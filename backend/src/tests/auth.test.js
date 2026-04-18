const request = require("supertest");
const app = require("../app");

describe("Auth flow (smoke)", () => {
  it("Rejects invalid OTP request", async () => {
    const res = await request(app)
      .post("/auth/request-otp")
      .send({ email: "invalid" });

    expect(res.statusCode).toBe(400);
  });
});
