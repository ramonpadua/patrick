cronAdd('cron_limpar_logs_antigos', '0 3 * * *', () => {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const dateStr = thirtyDaysAgo.toISOString().replace('T', ' ').substring(0, 19) + 'Z'
  $app
    .db()
    .newQuery('DELETE FROM audit_logs WHERE created < {:date}')
    .bind({ date: dateStr })
    .execute()
})
