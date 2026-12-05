export function DashboardAskFallback() {
  return (
    <>
      <p>Ask is not connected to an assistant yet, so I cannot answer that.</p>
      <p className="text-muted-foreground">
        Once it is, you ask in plain words. It answers from your workspace, or it shows you the
        change it is about to make and waits for you to confirm it. Nothing was looked up or changed
        just now.
      </p>
    </>
  )
}
