using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace HardshipApp.Api;

/// <summary>
/// Declares the <c>traceId</c> that every error response carries.
/// </summary>
/// <remarks>
/// Problem details writes it as an extension rather than a declared member, so it never
/// reaches the document on its own. A client that cannot see it in the schema cannot read
/// it without a cast, which is the one thing the generated types exist to avoid.
/// </remarks>
internal sealed class ProblemDetailsSchemaTransformer : IOpenApiSchemaTransformer
{
    public Task TransformAsync(
        OpenApiSchema schema,
        OpenApiSchemaTransformerContext context,
        CancellationToken cancellationToken)
    {
        if (context.JsonTypeInfo.Type == typeof(ProblemDetails)
            || context.JsonTypeInfo.Type == typeof(ValidationProblemDetails))
        {
            schema.Properties ??= new Dictionary<string, IOpenApiSchema>(StringComparer.Ordinal);
            schema.Properties["traceId"] = new OpenApiSchema { Type = JsonSchemaType.String };
        }

        return Task.CompletedTask;
    }
}
