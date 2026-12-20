# Gambito

Aplicativo web progressivo (PWA) para treino de xadrez. A interface tem rotas para início, perfil, jogadores seguidos, análise, problemas, aberturas, privacidade e termos. As rotas usam fragmentos (`#/perfil`) para permitir links diretos e histórico de navegação sem exigir configuração de servidor — inclusive no GitHub Pages.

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

Não são solicitadas senhas das plataformas. O app consulta dados públicos do Lichess e do chess.com; problemas táticos são servidos por um catálogo offline local. Partidas e análises ficam no navegador por padrão, podem ser exportadas/importadas pelo perfil e, após configurar uma conta Gambito, sincronizadas com a nuvem mediante ação explícita do usuário. O navegador também solicita recursos de terceiros usados pela interface, como fontes, bibliotecas e Stockfish. Os termos desses serviços e as obrigações legais aplicáveis devem ser revisados antes de um lançamento comercial.

O arquivo `data/puzzles.json` contém uma seleção compacta de problemas, distribuída em temas e faixas de rating. Ele é carregado na primeira vez que a pessoa abre um problema e fica no cache offline do PWA. Para regenerá-lo a partir do banco SQLite de origem, execute `python scripts/build_puzzle_catalog.py CAMINHO\lichess_puzzles.sqlite3`. O arquivo-fonte não é necessário em produção. Verifique a licença e mantenha os créditos do conjunto de dados usado antes de redistribuir o catálogo.

As atribuições atualmente exibidas no rodapé devem ser mantidas. Este README descreve o comportamento técnico do app e não substitui uma política de privacidade, termos de uso ou revisão jurídica do produto.

## Contas Gambito e sincronização (fundação inicial)

O uso sem cadastro permanece disponível. Para habilitar contas Gambito por e-mail e sincronização opcional:

1. Crie um projeto Supabase e aplique as migrações em ordem: `supabase/migrations/20261208000000_user_cloud_data.sql` e `supabase/migrations/20261208190000_account_lifecycle_and_sync_limits.sql`.
2. Em Authentication, habilite cadastro por e-mail/senha e configure a confirmação de e-mail e as URLs de redirecionamento para os endereços de desenvolvimento e produção. Inclua a URL do app com `?gambitoRecovery=1` (ou uma regra segura que a cubra) para o fluxo de recuperação de senha.
3. Preencha `url` e `anonKey` em `supabase-config.js` com a URL do projeto e a chave pública (publishable/anon). Essa chave é entregue ao navegador; **nunca** use a `service_role` ou outra chave secreta nesse arquivo.
4. Publique os arquivos novamente e atualize a versão do cache em `sw.js`.

Os dados locais são isolados por perfil de navegador e por conta Gambito autenticada. A sincronização é iniciada pelo usuário e inclui contas externas, partidas, análises, problemas, histórico de problemas e as preferências de jogadores seguidos e aberturas. O pacote diário, o histórico de relatórios, idioma e outras preferências locais permanecem neste dispositivo. A primeira sincronização pede confirmação; as exclusões também são sincronizadas como tombstones para impedir que registros removidos reapareçam em outro dispositivo. Para usar dados de uma versão anterior do app em uma conta autenticada, escolha explicitamente “Importar dados locais antigos”.

A função SQL aceita dados somente da conta autenticada e valida tamanho, estrutura, limite de armazenamento e frequência das gravações. A migração de ciclo de vida permite recuperação de senha e exclusão autenticada da conta e dos registros na nuvem. Antes de aplicar a migração de exclusão em um projeto com dados reais, faça e verifique um backup do banco.

Esta continua sendo uma base técnica, não um lançamento comercial concluído: não há cobrança nem recursos Premium. As páginas de privacidade e termos no app são rascunhos técnicos e exigem revisão jurídica, identificação do operador, canal de contato, política de retenção e configuração correta de URLs/e-mails no Supabase antes de abrir cadastros ao público. Teste as migrações, recuperação, exclusão, RLS e sincronização em um projeto Supabase de staging antes de produção.
