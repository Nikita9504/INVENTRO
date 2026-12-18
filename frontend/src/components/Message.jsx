export default function Message({ type = 'success', text }) {
  if (!text) return null;
  return <div className={`message ${type}`}>{text}</div>;
}
