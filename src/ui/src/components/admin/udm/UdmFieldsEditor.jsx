export default function UdmFieldsEditor({ fields = [], model }) {
  return (
    <div>
      <h4 style={{ margin: "0 0 0.5rem 0" }}>Fields ({fields.length})</h4>
      {fields.length === 0 ? (
        <div style={{ color: "#999", fontSize: "0.8rem", padding: "0.5rem 0" }}>
          No custom fields available
        </div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              <th style={thStyle}>Field Name</th>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Value</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                <td style={tdStyle}><strong>{field}</strong></td>
                <td style={tdStyle}>
                  <span style={{ fontSize: "0.7rem", color: "#666" }}>
                    {typeof (model && model[field]) === "object" ? "object" : typeof (model && model[field]) || "string"}
                  </span>
                </td>
                <td style={tdStyle}>
                  <code style={{ fontSize: "0.7rem", color: "#3b82f6" }}>
                    {model && model[field] !== undefined
                      ? typeof model[field] === "object"
                        ? JSON.stringify(model[field]).slice(0, 40)
                        : String(model[field]).slice(0, 40)
                      : "—"}
                  </code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const thStyle = {
  padding: "0.35rem 0.5rem",
  textAlign: "left",
  fontSize: "0.7rem",
  textTransform: "uppercase",
  color: "#666",
  borderBottom: "1px solid #e5e7eb",
};

const tdStyle = {
  padding: "0.3rem 0.5rem",
  fontSize: "0.8rem",
};