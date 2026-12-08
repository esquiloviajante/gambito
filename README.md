# Gambito

Aplicativo web progressivo (PWA) para treino de xadrez. A interface tem seis rotas: início, perfil, jogadores seguidos, análise, problemas e aberturas. As rotas usam fragmentos (`#/perfil`) para permitir links diretos e histórico de navegação sem exigir configuração de servidor — inclusive no GitHub Pages.

## Estrutura

- `index.html`: estrutura e pontos de entrada da interface.
- `styles.css`: estilos da aplicação.
- `app.js`: navegação e funcionalidades do Gambito.
- `sw.js`: cache offline e atualização da PWA.
- `manifest.json` e `icons/`: instalação em dispositivos compatíveis.

O projeto usa JavaScript e CSS nativos, sem etapa de compilação ou dependências de build, para manter a publicação simples e compatível com hospedagem estática.

## Executar e publicar

Publique todos os arquivos desta pasta no GitHub Pages (Settings > Pages > Deploy from a branch > `main` / root) ou em qualquer hospedagem estática que sirva arquivos HTML, CSS e JavaScript. Para testar localmente, use um servidor HTTP estático; abrir `index.html` diretamente como arquivo não habilita o service worker.

Depois de publicar, abra o endereço HTTPS no Chrome do celular e use “Instalar app”. Ao alterar arquivos do app, atualize a versão do cache em `sw.js` para disponibilizar a nova versão aos dispositivos que já instalaram o PWA.

## Dados e serviços externos

Não são solicitadas senhas das plataformas. O app consulta dados públicos do Lichess e do chess.com; partidas e análises ficam no navegador por padrão, podem ser exportadas/importadas pelo perfil e, após configurar uma conta Gambito, sincronizadas com a nuvem mediante ação explícita do usuário. O navegador também solicita recursos de terceiros usados pela interface, como fontes, bibliotecas e Stockfish. Os termos desses serviços e as obrigações legais aplicáveis devem ser revisados antes de um lançamento comercial.

As atribuições atualmente exibidas no rodapé devem ser mantidas. Este README descreve o comportamento técnico do app e não substitui uma política de privacidade, termos de uso ou revisão jurídica do produto.

## Contas Gambito e sincronização (fundação inicial)

O uso sem cadastro permanece disponível. Para habilitar contas Gambito por e-mail e sincronização opcional:

1. Crie um projeto Supabase e aplique `supabase/migrations/20261208000000_user_cloud_data.sql` no SQL Editor.
2. Em Authentication, habilite cadastro por e-mail/senha e configure a confirmação de e-mail e as URLs de redirecionamento para os endereços de desenvolvimento e produção.
3. Preencha `url` e `anonKey` em `supabase-config.js` com a URL do projeto e a chave pública (publishable/anon). Essa chave é entregue ao navegador; **nunca** use a `service_role` ou outra chave secreta nesse arquivo.
4. Publique os arquivos novamente e atualize a versão do cache em `sw.js`.

O botão de sincronização envia explicitamente partidas, análises, problemas, histórico de treino e contas externas do IndexedDB local para a conta autenticada. Também sincroniza a lista de jogadores seguidos e o progresso de aberturas. Na primeira sincronização, o app informa quantos registros locais serão enviados e pede confirmação. Os dados locais permanecem no dispositivo; não há envio automático. Este perfil de navegador fica vinculado à primeira conta Gambito usada para sincronizar, para evitar enviar os mesmos dados locais à conta de outra pessoa. A função SQL aceita somente os dados do usuário autenticado, e a tabela tem RLS para isolar as contas.

Esta é uma base técnica, não um lançamento comercial concluído: não há cobrança, recursos Premium, painel administrativo, recuperação/remoção completa de conta nem política de conflitos e exclusão entre dispositivos para todos os cenários. Antes de abrir cadastros ao público, validar o fluxo em um projeto Supabase de teste, configurar e-mail/domínio, política de privacidade, termos, retenção e exclusão de dados.
