const APP_NAME = 'ViajaJunto';

/** Título da aba: `Descobrir · ViajaJunto`. Sem página, só o nome do app. */
function pageTitle(page?: string) {
  return page ? `${page} · ${APP_NAME}` : APP_NAME;
}

export { pageTitle };
