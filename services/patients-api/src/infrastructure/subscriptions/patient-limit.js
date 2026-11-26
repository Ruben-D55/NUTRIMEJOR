import { DomainError, unavailable } from "../../domain/errors.js";
import { signedServiceHeaders } from "../security/service-auth.js";

export function patientLimit(config) {
  return async (organizationId) => {
    const path = `/v1/internal/organizations/${encodeURIComponent(organizationId)}/entitlements`;
    let snapshot;
    try {
      const response = await fetch(config.subscriptionsUrl + path, {
        headers: signedServiceHeaders(config.serviceKey, "GET", path),
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) throw new Error();
      snapshot = await response.json();
    } catch {
      throw unavailable("No se pudo consultar la cuota de pacientes.");
    }
    const feature = snapshot.features.find((item) => item.code === "patients.active");
    if (!feature?.enabled) throw new DomainError("La membresía no permite registrar pacientes.", 403, "FEATURE_NOT_ENTITLED");
    return feature.quota;
  };
}