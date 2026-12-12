package opensend

import "syscall/js"

func inBrowser() bool {
	global := js.Global()
	return !global.Get("window").IsUndefined() && !global.Get("document").IsUndefined()
}
