import axios from "axios"

export function getErrorMessage(e: unknown): string {
  if (!axios.isAxiosError(e)) return "Something went wrong. Try again."
  if (!e.response) return "Can't reach the server. Try again."
  const status = e.response.status
  if (status === 401) return "Wrong email or password."
  if (status === 409) return "That email is already in use."
  if (status === 422) return "Check your details and try again."
  if (status >= 500) return "Something went wrong on our side."
  const detail = e.response.data?.detail
  return typeof detail === "string" ? detail : "Something went wrong. Try again."
}