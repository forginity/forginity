import { describe, it, expect, vi, afterEach } from "vitest"
import { ResendEmailTransport, getOtpTransport } from "./resend-email.transport.js"
import { ConsoleOtpTransport } from "./console-otp.transport.js"

describe("ResendEmailTransport", () => {
  const originalFetch = globalThis.fetch
  const originalEnv = {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_PASS: process.env.SMTP_PASS,
    EMAIL_FROM: process.env.EMAIL_FROM,
    VITEST: process.env.VITEST,
  }

  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()

    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = value
      }
    }
  })

  it("uses Resend HTTPS API instead of SMTP when RESEND_API_KEY is configured", async () => {
    process.env.RESEND_API_KEY = "re_test_key_123"
    process.env.EMAIL_FROM = "auth@forginity.com"

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "email_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    )
    globalThis.fetch = fetchMock as typeof fetch

    const transport = new ResendEmailTransport()
    expect(transport.name).toBe("resend-http")

    const result = await transport.send({
      identifier: "rider@example.com",
      identifierType: "email",
      otp: "123456",
      purpose: "authentication",
      expiresInSeconds: 600,
      productName: "TrackRide",
    })

    expect(result).toEqual({ success: true, messageId: "email_123" })
    expect(fetchMock).toHaveBeenCalledTimes(1)

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe("https://api.resend.com/emails")
    expect(init?.method).toBe("POST")
    expect(init?.headers).toEqual({
      Authorization: "Bearer re_test_key_123",
      "Content-Type": "application/json",
    })

    const payload = JSON.parse(String(init?.body))
    expect(payload.from).toBe("Forginity <auth@forginity.com>")
    expect(payload.to).toEqual(["rider@example.com"])
    expect(payload.subject).toContain("TrackRide")
    expect(payload.html).toContain("123456")
    expect(payload.text).toContain("123456")
  })

  it("uses Resend HTTPS API when SMTP_PASS is configured with default Resend host", async () => {
    delete process.env.RESEND_API_KEY
    process.env.SMTP_PASS = "re_smtp_pass_456"
    process.env.SMTP_HOST = "smtp.resend.com"
    process.env.EMAIL_FROM = "user@gmail.com"

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "email_456" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    )
    globalThis.fetch = fetchMock as typeof fetch

    const transport = new ResendEmailTransport()
    expect(transport.name).toBe("resend-http")

    const result = await transport.send({
      identifier: "rider@example.com",
      identifierType: "email",
      otp: "654321",
      purpose: "authentication",
      expiresInSeconds: 600,
    })

    expect(result).toEqual({ success: true, messageId: "email_456" })
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1]?.body))
    expect(payload.from).toBe("Forginity <onboarding@resend.dev>")
  })

  it("returns provider error message when Resend HTTPS API rejects request", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          statusCode: 403,
          message: "You can only send testing emails to your own email address.",
        }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      )
    )
    globalThis.fetch = fetchMock as typeof fetch
    vi.spyOn(console, "error").mockImplementation(() => {})

    const transport = new ResendEmailTransport({ apiKey: "re_test_key_123" })
    const result = await transport.send({
      identifier: "other@example.com",
      identifierType: "email",
      otp: "123456",
      purpose: "authentication",
      expiresInSeconds: 600,
    })

    expect(result.success).toBe(false)
    expect(result.error).toContain("You can only send testing emails to your own email address.")
  })

  it("returns friendly timeout message when Resend HTTPS API request times out", async () => {
    const timeoutErr = new Error("The operation timed out.")
    timeoutErr.name = "TimeoutError"
    globalThis.fetch = vi.fn().mockRejectedValue(timeoutErr) as typeof fetch
    vi.spyOn(console, "error").mockImplementation(() => {})

    const transport = new ResendEmailTransport({ apiKey: "re_test_key_123" })
    const result = await transport.send({
      identifier: "rider@example.com",
      identifierType: "email",
      otp: "123456",
      purpose: "authentication",
      expiresInSeconds: 600,
    })

    expect(result).toEqual({
      success: false,
      error: "Email service connection timed out. Please check your network connection and try again.",
    })
  })

  it("rejects non-email delivery attempts", async () => {
    const transport = new ResendEmailTransport({ apiKey: "re_test_key_123" })
    const result = await transport.send({
      identifier: "+15551234567",
      identifierType: "phone",
      otp: "123456",
      purpose: "authentication",
      expiresInSeconds: 600,
    })

    expect(result).toEqual({
      success: false,
      error: "ResendEmailTransport only supports email delivery",
    })
  })

  it("selects nodemailer transport when a custom non-Resend SMTP host is configured", () => {
    process.env.SMTP_HOST = "smtp.mailtrap.io"
    process.env.SMTP_PASS = "mailtrap_pass"

    const transport = new ResendEmailTransport()
    expect(transport.name).toBe("resend-nodemailer")
  })

  it("getOtpTransport returns ConsoleOtpTransport under VITEST and ResendEmailTransport in runtime with credentials", () => {
    process.env.RESEND_API_KEY = "re_test_key_123"
    expect(getOtpTransport()).toBeInstanceOf(ConsoleOtpTransport)

    delete process.env.VITEST
    const runtimeTransport = getOtpTransport()
    expect(runtimeTransport).toBeInstanceOf(ResendEmailTransport)
    expect(runtimeTransport.name).toBe("resend-http")
  })
})
