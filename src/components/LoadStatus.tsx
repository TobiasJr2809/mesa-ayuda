export function Loading() {
  return (
    <p className="load-status" role="status">
      Cargando…
    </p>
  )
}

export function LoadError({ onRetry, onSignOut }: { onRetry: () => void; onSignOut?: () => void }) {
  return (
    <div className="load-status" role="alert">
      <p>No pudimos cargar los datos. Revisa tu internet.</p>
      <div className="form-actions">
        <button type="button" className="button" onClick={onRetry}>Reintentar</button>
        {onSignOut && (
          <button type="button" className="button button-secondary" onClick={onSignOut}>Salir</button>
        )}
      </div>
    </div>
  )
}
