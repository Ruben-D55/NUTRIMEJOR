import { DomainError, unavailable } from "../../domain/errors.js";
import { signedServiceHeaders } from "../security/service-auth.js";

export class EntitlementClient {
  constructor(config) {
    this.baseUrl = config.subscriptionsUrl;
    this.serviceKey = config.serviceKey;
    this.timeoutMs = config.subscriptionsTimeoutMs;
  }

  async snapshot(organizationId, requestId = crypto.randomUUID()) {
    const path = `/v1/internal/organizations/${encodeURIComponent(organizationId)}/entitlements`;
    let response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        headers: signedServiceHeaders(this.serviceKey, "GET", path, { "x-request-id": requestId }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch {
      throw unavailable("El servicio de membresías no está disponible.");
    }
    if (!response.ok) throw unavailable("No se pudo validar la membresía.");
    return response.json();
  }

  async assertQuota(organizationId, featureCode, currentUsage, requestId = crypto.randomUUID()) {
    const snapshot = await this.snapshot(organizationId, requestId);
    const feature = snapshot.features.find((item) => item.code === featureCode);
    if (!feature?.enabled) {
      throw new DomainError("La función no está incluida en el plan actual.", 403, "FEATURE_NOT_ENTITLED");
    }
    if (feature.quota != null && currentUsage >= feature.quota) {
      throw new DomainError("Se alcanzó la cuota del plan para esta función.", 409, "QUOTA_EXCEEDED");
    }
    return feature;
  }
}
