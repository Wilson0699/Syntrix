import { useState, useEffect, useRef } from "react";
import { udm } from "../../../services/udm";

export default function UdmSearchBar({ onSelectResult }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults(null);
      setShowResults(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await udm.search(query.trim());
        setResults(data);
        setShowResults(true);
      } catch (err) {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = (type, id, name) => {
    setShowResults(false);
    setQuery("");
    if (onSelectResult) onSelectResult(type, id, name);
  };

  const totalResults = results
    ? results.models.length + results.fields.length + results.relationships.length + results.versions.length
    : 0;

  return (
    <div ref={wrapperRef} style={{ position: "relative", marginBottom: "0.75rem" }}>
      <div style={{ position: "relative" }}>
        <input
          type="text"
          placeholder="Search UDM models, fields, relationships..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (results) setShowResults(true); }}
          style={{
            width: "100%",
            padding: "8px 10px 8px 32px",
            fontSize: "0.85rem",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            boxSizing: "border-box",
          }}
        />
        <span style={{ position: "absolute", left: 10, top: 8, fontSize: "0.9rem", color: "#999" }}>
          🔍
        </span>
        {loading && (
          <span style={{ position: "absolute", right: 10, top: 8, fontSize: "0.75rem", color: "#999" }}>
            Searching...
          </span>
        )}
      </div>

      {showResults && results && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: "#fff",
            border: "1px solid #d1d5db",
            borderRadius: "0 0 6px 6px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            zIndex: 100,
            maxHeight: 400,
            overflow: "auto",
          }}
        >
          {totalResults === 0 && (
            <div style={{ padding: "1rem", color: "#999", fontSize: "0.8rem", textAlign: "center" }}>
              No results found for "{query}"
            </div>
          )}

          {renderSection("Models", results.models, "#3b82f6", handleSelect)}
          {renderSection("Fields", results.fields, "#22c55e", handleSelect)}
          {renderSection("Relationships", results.relationships, "#f59e0b", handleSelect)}
          {renderSection("Versions", results.versions, "#8b5cf6", handleSelect)}

          {totalResults > 0 && (
            <div style={{ padding: "0.35rem 0.75rem", fontSize: "0.7rem", color: "#999", borderTop: "1px solid #f3f4f6" }}>
              {totalResults} result{totalResults !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function renderSection(title, items, color, onSelect) {
  if (!items || items.length === 0) return null;

  return (
    <div>
      <div
        style={{
          padding: "0.3rem 0.75rem",
          fontSize: "0.65rem",
          fontWeight: "bold",
          textTransform: "uppercase",
          color,
          background: "#f9fafb",
          borderBottom: "1px solid #f3f4f6",
        }}
      >
        {title} ({items.length})
      </div>
      {items.slice(0, 8).map((item, i) => (
        <div
          key={item.id || i}
          onClick={() => onSelect(item.entity_type || item.source, item.id, item.name || item.source)}
          style={{
            padding: "0.35rem 0.75rem",
            cursor: "pointer",
            fontSize: "0.8rem",
            borderBottom: "1px solid #f9fafb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          onMouseEnter={(e) => (e.target.style.background = "#eff6ff")}
          onMouseLeave={(e) => (e.target.style.background = "transparent")}
        >
          <div>
            {item.entity_type && (
              <span
                style={{
                  display: "inline-block",
                  padding: "0 4px",
                  borderRadius: "3px",
                  fontSize: "0.6rem",
                  fontWeight: "bold",
                  color: "#fff",
                  background: color,
                  marginRight: "0.3rem",
                  textTransform: "uppercase",
                }}
              >
                {item.entity_type}
              </span>
            )}
            <strong>{item.name || item.source}</strong>
            {item.relationship && (
              <span style={{ color: "#666" }}>
                {" "}
                {item.source} → {item.relationship} → {item.target}
              </span>
            )}
          </div>
          <span style={{ color: "#999", fontSize: "0.65rem" }}>
            {item.version ? `v${item.version}` : ""}
          </span>
        </div>
      ))}
    </div>
  );
}