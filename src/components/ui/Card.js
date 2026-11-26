export default function Card({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
