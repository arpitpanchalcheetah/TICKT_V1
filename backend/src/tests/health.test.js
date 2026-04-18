const request = require("supertest");
const app = require("../app");

describe("Health endpoints", () => {
  it("GET /health/live returns alive", async () => {
    const res = await request(app).get("/health/live");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("alive");
  });

  it("GET /health/ready returns ready", async () => {
    const res = await request(app).get("/health/ready");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ready");
  });
});
