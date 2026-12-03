import nodemailer, { type Transporter } from "nodemailer"
import type {
  OtpDeliveryOptions,
  OtpDeliveryResult,
  OtpTransport,
  ResendEmailTransportConfig,
} from "../types/otp.types.js"
import { ConsoleOtpTransport } from "./console-otp.transport.js"
import { generateOtpEmailTemplate } from "../templates/otp-email.template.js"

const RESEND_API_URL = "https://api.resend.com/emails"
const RESEND_REQUEST_TIMEOUT_MS = 15_000

function resolveFromAddress(raw: string): string {
  const trimmed = raw.trim()
  // Resend requires a verified custom domain or the sandbox domain onboarding@resend.dev.
  // Public webmail domains (@gmail.com, @yahoo.com) cannot be used as the sender.
  if (!trimmed || /@(gmail|yahoo|hotmail|outlook)\.com/i.test(trimmed)) {
    return "Forginity <onboarding@resend.dev>"
  }
  if (!trimmed.includes("@")) {
    // User provided bare domain name e.g. "nubeofthought.space"
    return `Forginity <auth@${trimmed}>`
  }
  if (trimmed.startsWith("@")) {
    return `Forginity <auth${trimmed}>`
  }
  if (!trimmed.includes("<")) {
    return `Forginity <${trimmed}>`
  }
  return trimmed
}

export class ResendEmailTransport implements OtpTransport {
  public readonly name: string
  private transporter: Transporter | null = null
  private apiKey: string = ""
  private fromAddress: string

  constructor(config?: ResendEmailTransportConfig) {
    const rawFrom = config?.from || process.env.EMAIL_FROM || ""
    this.fromAddress = resolveFromAddress(rawFrom)

    const envSmtpHost = process.env.SMTP_HOST?.trim()
    const explicitCustomSmtp = Boolean(
      config?.host ||
        config?.port !== undefined ||
        (envSmtpHost && envSmtpHost !== "smtp.resend.com")
    )

    const resolvedApiKey = (
      config?.apiKey ||
      process.env.RESEND_API_KEY ||
      config?.pass ||
      process.env.SMTP_PASS ||
      ""
    ).trim()

    // Prefer Resend's HTTPS API (port 443) over SMTP (port 465/587), since PaaS hosts
    // such as Render free tier block outbound SMTP traffic and cause ETIMEDOUT.
    if (!explicitCustomSmtp && resolvedApiKey) {
      this.name = "resend-http"
      this.apiKey = resolvedApiKey
      return
    }

    this.name = "resend-nodemailer"
    const host = config?.host || envSmtpHost || "smtp.resend.com"
    const port =
      config?.port ||
      (process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 465)
    const secure = config?.secure !== undefined ? config.secure : port === 465
    const user = config?.user || process.env.SMTP_USER || "resend"

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass: resolvedApiKey,
      },
    })
  }

  async send(options: OtpDeliveryOptions): Promise<OtpDeliveryResult> {
    if (options.identifierType !== "email") {
      return {
        success: false,
        error: "ResendEmailTransport only supports email delivery",
      }
    }

    const { subject, html, text } = generateOtpEmailTemplate({
      otp: options.otp,
      purpose: options.purpose,
      expiresInMinutes: Math.ceil(options.expiresInSeconds / 60),
      ...(options.productName ? { productName: options.productName } : {}),
    })

    if (this.transporter) {
      return this.sendViaSmtp(options.identifier, subject, html, text)
    }

    return this.sendViaResendApi(options.identifier, subject, html, text)
  }

  private async sendViaResendApi(
    to: string,
    subject: string,
    html: string,
    text: string
  ): Promise<OtpDeliveryResult> {
    if (!this.apiKey) {
      return {
        success: false,
        error: "Email service is not configured (missing RESEND_API_KEY).",
      }
    }

    try {
      const response = await fetch(RESEND_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: this.fromAddress,
          to: [to],
          subject,
          html,
          text,
        }),
        signal: AbortSignal.timeout(RESEND_REQUEST_TIMEOUT_MS),
      })

      const body = (await response.json().catch(() => null)) as
        | { id?: string; message?: string; error?: string }
        | null

      if (!response.ok) {
        const providerError =
          body?.message || body?.error || `HTTP ${response.status}`
        console.error(
          `[ResendEmailTransport] Resend API rejected email (${response.status}):`,
          providerError
        )
        return {
          success: false,
          error: `Email provider rejected request: ${providerError}`,
        }
      }

      return {
        success: true,
        messageId: body?.id,
      }
    } catch (error: any) {
      console.error(
        "[ResendEmailTransport] Failed to send email via Resend HTTPS API:",
        error
      )

      if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        return {
          success: false,
          error:
            "Email service connection timed out. Please check your network connection and try again.",
        }
      }

      return {
        success: false,
        error: error?.message
          ? `Email delivery error: ${error.message}`
          : "Failed to dispatch verification email.",
      }
    }
  }

  private async sendViaSmtp(
    to: string,
    subject: string,
    html: string,
    text: string
  ): Promise<OtpDeliveryResult> {
    try {
      const info = await this.transporter!.sendMail({
        from: this.fromAddress,
        to,
        subject,
        html,
        text,
      })

      return {
        success: true,
        messageId: info.messageId,
      }
    } catch (error: any) {
      console.error(
        "[ResendEmailTransport] Failed to send email via nodemailer:",
        error
      )

      const errCode = error?.code || ""
      const errSyscall = error?.syscall || ""
      let friendlyMessage = "Failed to dispatch verification email."

      if (
        errCode === "EAI_AGAIN" ||
        errCode === "ENOTFOUND" ||
        errCode === "EDNS" ||
        errSyscall === "getaddrinfo"
      ) {
        friendlyMessage =
          "Email service network error: unable to resolve mail server (DNS/network issue). Please verify your connection or try again shortly."
      } else if (errCode === "ETIMEDOUT" || errCode === "ESOCKETTIMEDOUT") {
        friendlyMessage =
          "Email service connection timed out. Please check your network connection and try again."
      } else if (errCode === "ECONNREFUSED" || errCode === "ECONNRESET") {
        friendlyMessage =
          "Email service connection was reset or refused by the mail server. Please try again shortly."
      } else if (error?.responseCode >= 400 && error?.responseCode < 500) {
        friendlyMessage = `Email provider rejected request: ${error?.message || "Invalid recipient or sender."}`
      } else if (error?.message) {
        friendlyMessage = `Email delivery error: ${error.message}`
      }

      return {
        success: false,
        error: friendlyMessage,
      }
    }
  }
}

// Default singleton for testing / development
const defaultConsoleTransport = new ConsoleOtpTransport()

/**
 * Factory to retrieve the active OTP transport based on environment settings.
 * In automated test suites or when no SMTP/Resend credentials exist,
 * defaults to ConsoleOtpTransport to ensure 0-cost, 100% deterministic tests.
 */
export function getOtpTransport(): OtpTransport {
  const hasResendCredentials = Boolean(
    process.env.RESEND_API_KEY || process.env.SMTP_PASS
  )

  // Use live Resend transport when running the app with credentials configured
  // In automated test runs (VITEST) or when credentials are absent, default to ConsoleOtpTransport
  if (!process.env.VITEST && hasResendCredentials) {
    return new ResendEmailTransport()
  }

  return defaultConsoleTransport
}

export { defaultConsoleTransport }
