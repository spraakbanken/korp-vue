const currentMode = (() => {
  if (typeof window == "undefined") return "default"
  const params = new URLSearchParams(location.search)
  return params.get("mode") || "default"
})()

export default currentMode
