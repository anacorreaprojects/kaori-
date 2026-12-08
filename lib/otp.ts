
import { createHash, randomInt } from "node:crypto";

export function gerarCodigoOTP(): string {
  return randomInt(0, 1_000_000)
    .toString()
    .padStart(6, "0");
}

export function gerarHashOTP(
  email: string,
  codigo: string
): string {
  const segredo = process.env.OTP_HASH_SECRET;

  if (!segredo || segredo.length < 32) {
    throw new Error(
      "OTP_HASH_SECRET precisa ter pelo menos 32 caracteres."
    );
  }

  return createHash("sha256")
    .update(`${segredo}:${email}:${codigo}`)
    .digest("hex");
}
