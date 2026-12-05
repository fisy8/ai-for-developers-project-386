import "@typespec/http";
import "@typespec/openapi";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{ title: "Календарь звонков" })
namespace CallCalendar;

model HealthStatus {
  status: "ok";
}

model HealthResponse {
  @statusCode statusCode: 200;
  @header contentType: "application/json";
  @body body: HealthStatus;
}

@route("/api/health")
@get
@operationId("getHealth")
op health(): HealthResponse;
