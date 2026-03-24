export interface TokenValidationResponseDTO {
  valid: boolean;
  username?: string;
  error?: string;
  token?: string;
}
