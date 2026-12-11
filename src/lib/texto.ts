export function dividirEmTrechos(texto: string, limite = 5500): string[] {
  const limpo = texto.trim();
  if (!limpo) return [];
  if (limpo.length <= limite) return [limpo];

  const paragrafos = limpo.split(/\n{2,}/).map((item) => item.trim()).filter(Boolean);
  const trechos: string[] = [];
  let atual = "";

  const adicionar = (pedaco: string) => {
    if (!pedaco) return;
    if ((atual + "\n\n" + pedaco).trim().length <= limite) {
      atual = atual ? `${atual}\n\n${pedaco}` : pedaco;
    } else {
      if (atual) trechos.push(atual);
      if (pedaco.length <= limite) {
        atual = pedaco;
      } else {
        for (let i = 0; i < pedaco.length; i += limite) {
          trechos.push(pedaco.slice(i, i + limite));
        }
        atual = "";
      }
    }
  };

  paragrafos.forEach(adicionar);
  if (atual) trechos.push(atual);
  return trechos;
}