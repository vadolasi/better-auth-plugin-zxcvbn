import { APIError } from "better-auth/api"
import { describe, expect, it } from "vitest"
import { zxcvbnPlugin } from "./index"

describe("zxcvbn-plugin", () => {
  describe("password validation", () => {
    const getMockContext = () => ({
      password: {
        hash: async (password: string) => password,
        verify: async () => true,
        config: { minPasswordLength: 8, maxPasswordLength: 128 }
      }
    })

    it("should reject weak passwords", async () => {
      const plugin = zxcvbnPlugin()
      // @ts-expect-error: test mock
      const result = plugin.init?.(getMockContext())
      const validate = result?.context?.password?.validate

      await expect(validate?.("123456")).rejects.toThrow(APIError)
      await expect(validate?.("password")).rejects.toThrow(APIError)
    })

    it("should accept strong passwords", async () => {
      const plugin = zxcvbnPlugin()
      // @ts-expect-error: test mock
      const result = plugin.init?.(getMockContext())
      const validate = result?.context?.password?.validate

      await expect(validate?.("MyC0mpl3x!P@ssW0rd2024")).resolves.not.toThrow()
    })
  })
})
