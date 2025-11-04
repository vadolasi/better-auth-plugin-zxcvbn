import type { BetterAuthPlugin } from "@better-auth/core"
import { defineErrorCodes } from "@better-auth/core/utils"
import { type Options, zxcvbnAsync, zxcvbnOptions } from "@zxcvbn-ts/core"
import * as zxcvbnCommonPackage from "@zxcvbn-ts/language-common"
import { APIError } from "better-auth/api"

export interface ZxcvbnPluginOptions {
  zxcvbnOptionsOverride?: Options
}

const ERROR_CODES = defineErrorCodes({
  PASSWORD_TOO_WEAK:
    "The password you entered is too weak. Please choose a stronger password."
})

export const zxcvbnPlugin = (
  options?: ZxcvbnPluginOptions
): BetterAuthPlugin => {
  if (options?.zxcvbnOptionsOverride) {
    zxcvbnOptions.setOptions(options.zxcvbnOptionsOverride)
  } else {
    zxcvbnOptions.setOptions({
      dictionary: {
        ...zxcvbnCommonPackage.dictionary
      },
      graphs: zxcvbnCommonPackage.adjacencyGraphs
    })
  }

  async function validate(password: string, userInputs?: (string | number)[]) {
    const result = await zxcvbnAsync(password, userInputs)
    if (result.score < 3) {
      let message = "The provided password is too weak."
      if (result.feedback) {
        if (result.feedback.warning) message += ` ${result.feedback.warning}`
        if (result.feedback.suggestions?.length)
          message += ` ${result.feedback.suggestions.join(" ")}`
      }
      throw new APIError("BAD_REQUEST", { message, code: "PASSWORD_TOO_WEAK" })
    }
  }

  return {
    id: "zxcvbn",
    init(ctx) {
      return {
        context: {
          password: {
            ...ctx.password,
            async hash(password) {
              await validate(password)
              return ctx.password.hash(password)
            }
          }
        }
      }
    },
    $ERROR_CODES: ERROR_CODES
  }
}
