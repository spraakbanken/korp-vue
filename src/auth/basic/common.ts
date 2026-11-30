/** Container for a function for starting the login workflow */
export const attemptLogin: { start: () => Promise<void> } = {
  // Initialize with a placeholder function
  start: () => {
    throw new Error("Login function must be set")
  },
}
