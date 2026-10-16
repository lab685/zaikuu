import NotificationsScreen from "../notifications";

// Thin tab route: the screen itself stays at app/notifications.tsx so vendor and
// stack pushes to /notifications still resolve to it outside the student tab bar.
export default function NotificationsTab() {
  return <NotificationsScreen showBackButton={false} edges={["top"]} />;
}
