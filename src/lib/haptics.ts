// Short haptic tick. Android/Chrome uses the Vibration API; iOS Safari (18+)
// lacks it but plays a haptic when a native `switch` checkbox is toggled, so a
// hidden one is toggled through its label instead.
export function hapticTap(host: HTMLElement = document.body, duration = 30) {
  if (typeof navigator.vibrate === 'function') {
    try {
      if (navigator.vibrate(duration)) return
    } catch {
      // Fall through to the iOS switch technique.
    }
  }

  const label = document.createElement('label')
  label.setAttribute('aria-hidden', 'true')
  label.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden'
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.setAttribute('switch', '')
  input.tabIndex = -1
  label.appendChild(input)
  host.appendChild(label)
  label.click()
  label.remove()
}
