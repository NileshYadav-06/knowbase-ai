// Next.js creates a template again for every page (a layout stays). So each
// page fades in when you open it, and the menu around it doesn't move.
export default function AppTemplate({ children }) {
  return <div className="animate-fade">{children}</div>;
}
