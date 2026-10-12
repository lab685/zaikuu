import {
  KeyboardAvoidingView as RCKeboardAvoidingView,
  type KeyboardAvoidingViewProps,
} from "react-native-keyboard-controller";

/**
 * App-wide KeyboardAvoidingView with a small extra lift so the caret/last
 * line of focused inputs is not flush against (or half-hidden by) the
 * keyboard edge. In react-native-keyboard-controller, padding ends up as
 * `keyboardHeight + keyboardVerticalOffset`, so 24px pushes content slightly
 * above the keyboard.
 */
export function KeyboardAvoidingView({
  keyboardVerticalOffset = 24,
  ...props
}: KeyboardAvoidingViewProps) {
  return (
    <RCKeboardAvoidingView
      keyboardVerticalOffset={keyboardVerticalOffset}
      {...props}
    />
  );
}
