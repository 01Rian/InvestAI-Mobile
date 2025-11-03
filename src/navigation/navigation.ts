let _router: any = null;

export function setRouter(router: any) {
  _router = router;
}

export function replace(path: string) {
  try {
    if (_router && typeof _router.replace === "function") {
      _router.replace(path);
    } else {
      console.log("NavigationService: router not registered yet, cannot replace to", path);
    }
  } catch (e) {
    console.log("NavigationService.replace error:", e);
  }
}

export function push(path: string) {
  try {
    if (_router && typeof _router.push === "function") {
      _router.push(path);
    } else {
      console.log("NavigationService: router not registered yet, cannot push", path);
    }
  } catch (e) {
    console.log("NavigationService.push error:", e);
  }
}
