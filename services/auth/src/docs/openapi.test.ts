import { describe, it, expect, afterEach } from "vitest"
import request from "supertest"
import app from "../app.js"
import { buildOpenApiServers } from "./openapi.js"

describe("Auth OpenAPI / Swagger Integration", () => {
  const originalNodeEnv = process.env.NODE_ENV
  const originalRenderUrl = process.env.RENDER_EXTERNAL_URL
  const originalApiUrl = process.env.API_URL

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv
    if (originalRenderUrl === undefined) {
      delete process.env.RENDER_EXTERNAL_URL
    } else {
      process.env.RENDER_EXTERNAL_URL = originalRenderUrl
    }
    if (originalApiUrl === undefined) {
      delete process.env.API_URL
    } else {
      process.env.API_URL = originalApiUrl
    }
  })

  it("should redirect /api/docs without trailing slash to /api/docs/", async () => {
    const res = await request(app).get("/api/docs")
    expect(res.status).toBe(301)
    expect(res.headers.location).toBe("/api/docs/")
  })

  it("should serve Swagger UI HTML and configure dynamic /api/docs.json URL", async () => {
    const htmlRes = await request(app).get("/api/docs/")
    expect(htmlRes.status).toBe(200)
    expect(htmlRes.text).toContain("swagger-ui")

    const initRes = await request(app).get("/api/docs/swagger-ui-init.js")
    expect(initRes.status).toBe(200)
    expect(initRes.text).toContain('"/api/docs.json"')
  })

  it("should use the incoming Render HTTPS host in OpenAPI servers instead of localhost", async () => {
    process.env.NODE_ENV = "production"
    const res = await request(app)
      .get("/api/docs.json")
      .set("X-Forwarded-Proto", "https")
      .set("Host", "forginity-auth-uat.onrender.com")

    expect(res.status).toBe(200)
    expect(res.body.servers[0]).toEqual({
      url: "https://forginity-auth-uat.onrender.com",
      description: "Current Server",
    })
    expect(res.body.servers.some((s: { url: string }) => s.url.includes("localhost"))).toBe(false)
  })

  it("should fall back to RENDER_EXTERNAL_URL when no request origin is passed", () => {
    process.env.NODE_ENV = "production"
    process.env.RENDER_EXTERNAL_URL = "https://forginity-auth-uat.onrender.com/"

    const servers = buildOpenApiServers()
    expect(servers).toEqual([
      {
        url: "https://forginity-auth-uat.onrender.com",
        description: "Render Deployment Server",
      },
    ])
  })

  it("should return valid OpenAPI spec with securitySchemes and onboarding path", async () => {
    const res = await request(app).get("/api/docs.json")
    expect(res.status).toBe(200)
    expect(res.body.components.securitySchemes).toHaveProperty("BearerAuth")
    expect(res.body.paths["/api/auth/onboarding"].post.security).toEqual([{ BearerAuth: [] }])
    expect(res.body.paths["/api/auth/google"].post).toBeDefined()
    expect(res.body.paths["/api/auth/session/refresh"].post).toBeDefined()
    expect(res.body.paths["/api/auth/session"].post).toBeDefined()
    expect(res.body.paths["/api/auth/session/revoke"].post).toBeDefined()
    expect(res.body.paths["/api/auth/session/logout"].post.security).toEqual([{ BearerAuth: [] }])
    expect(res.body.paths["/api/auth/session/revoke-all"].post.security).toEqual([{ BearerAuth: [] }])
    expect(res.body.paths["/api/auth/session/logout-all"].post.security).toEqual([{ BearerAuth: [] }])
    expect(res.body.paths["/api/auth/session/me"].get.security).toEqual([{ BearerAuth: [] }])
    expect(res.body.paths["/api/auth/health"].get).toBeDefined()
    expect(res.body.paths["/api/health"].get).toBeDefined()
    expect(res.body.paths["/api/users/me"].get).toBeDefined()
    expect(res.body.paths["/api/users/me"].put).toBeDefined()
    expect(res.body.paths["/api/users/me"].delete).toBeDefined()
    expect(res.body.paths["/api/users/me/emergency-contacts"].get).toBeDefined()
    expect(res.body.paths["/api/users/me/emergency-contacts"].post).toBeDefined()
    expect(res.body.paths["/api/users/{userId}/restore"].post.tags).toContain("Admin User Management")
    expect(res.body.paths["/api/users"].get.tags).toContain("Admin User Management")
    expect(res.body.paths["/api/users/{userId}"].get.tags).toContain("Admin User Management")
    expect(res.body.paths["/api/users/{userId}/status"].patch.tags).toContain("Admin User Management")
  })
})
