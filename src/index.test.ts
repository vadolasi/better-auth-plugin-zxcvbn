import { zxcvbnOptions } from "@zxcvbn-ts/core"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { describe, expect, it } from "vitest"
import { zxcvbnPlugin } from "./index"

describe("zxcvbn-plugin", () => {
  describe("default configuration", () => {
    it("initializes without errors", () => {
      expect(() => {
        betterAuth({
          plugins: [zxcvbnPlugin()]
        })
      }).not.toThrow()
    })
  })

  describe("with custom zxcvbn options", () => {
    it("initializes without errors", () => {
      const customOptions = {
        dictionary: {
          // Custom dictionary entries can be added here
        },
        graphs: {
          // Custom adjacency graphs can be added here
        }
      }
      zxcvbnOptions.setOptions(customOptions)
      expect(() => {
        betterAuth({
          plugins: [
            zxcvbnPlugin({
              zxcvbnOptionsOverride: zxcvbnOptions
            })
          ]
        })
      }).not.toThrow()
    })
  })

  describe("password validation", () => {
    it("should reject weak passwords", async () => {
      const auth = betterAuth({
        plugins: [zxcvbnPlugin()]
      })

      const context = await auth.$context
      const validate = (
        context.password as unknown as {
          validate: (password: string) => Promise<void>
        }
      )?.validate

      await expect(validate("123456")).rejects.toThrow(APIError)
      await expect(validate("password")).rejects.toThrow(APIError)
      await expect(validate("qwerty")).rejects.toThrow(APIError)
    })

    it("should accept strong passwords", async () => {
      const auth = betterAuth({
        plugins: [zxcvbnPlugin()]
      })

      const context = await auth.$context
      const validate = (
        context.password as unknown as {
          validate: (password: string) => Promise<void>
        }
      )?.validate

      await expect(validate("MyC0mpl3x!P@ssW0rd2024")).resolves.not.toThrow()
      await expect(validate("Tr0ng$ecureP@ssw0rd!")).resolves.not.toThrow()
    })
  })
})
