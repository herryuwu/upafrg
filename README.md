# UPA Controle — Antimicrobianos

Sistema de controle de dispensação de antimicrobianos da farmácia da UPA de Fazenda Rio Grande. Ele substitui a ficha de papel: cada paciente tem uma ficha com os medicamentos, o tempo de uso, as doses registradas (dia e horário) e um histórico de quem fez cada ação.

Esta versão guarda tudo num banco de dados (Supabase), com login individual e níveis de acesso.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página: tela de login, criação de senha e o app |
| `css/estilo.css` | Visual |
| `js/config.js` | **Você preenche:** endereço e chave pública do Supabase |
| `js/dados.js` | Conversa com o banco (ler, gravar, login, usuários) |
| `js/app.js` | Telas e regras do app |
| `supabase/schema.sql` | Cria as tabelas e as regras de acesso no banco |
| `supabase/functions/admin-usuarios/index.ts` | Função que cria usuários com a senha padrão |
| `netlify.toml` | Configuração de segurança do site no Netlify |

## Papéis

| | Farmacêutico(a) | Técnico(a) | Coordenação |
|---|:-:|:-:|:-:|
| Ver fichas, baixar PDF, exportar backup | ✓ | ✓ | ✓ |
| Criar ficha, adicionar medicamento, registrar dose | ✓ | ✓ | |
| Apagar dose registrada por engano | todas | só as próprias | |
| Estender o tempo de uso e liberar o tratamento | ✓ | ✓ | |
| Suspender, editar ou remover medicamento, voltar para tratamento | ✓ | | |
| Lixeira e exclusão definitiva | ✓ | | |
| Importar backup | ✓ | | |
| Criar usuários e voltar senha para a padrão | ✓ | | |

Essas regras valem no próprio banco de dados. Se alguém tentar burlar a tela, o banco recusa.

## Senha padrão

Toda conta nova começa com a senha padrão **`UPACONTROLE2026`**. No primeiro acesso, a pessoa é obrigada a criar uma senha própria (mínimo de 8 caracteres, com pelo menos um número, diferente da padrão).

Se alguém esquecer a senha, um farmacêutico abre **Usuários → Senha padrão**. A senha volta a ser `UPACONTROLE2026` e a pessoa cria uma nova no próximo acesso.

A senha padrão não aparece no código do site. Ela fica só na função do Supabase. Para trocá-la (por exemplo, se vazar), crie o segredo `SENHA_PADRAO` em **Edge Functions → Secrets** com o valor novo.

---

## Configuração (uma vez só)

### 1. Criar o projeto no Supabase

1. Entre em [supabase.com](https://supabase.com) e crie uma conta.
2. Clique em **New project**. Escolha a região **South America (São Paulo)** e anote a senha do banco num lugar seguro.

### 2. Criar as tabelas

1. No painel do projeto, abra **SQL Editor**.
2. Cole o conteúdo inteiro de `supabase/schema.sql` e clique em **Run**.

Pode rodar de novo no futuro sem perder dados.

### 3. Fechar o cadastro público

Em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up** e salve. Assim só entra quem um farmacêutico cadastrar.

### 4. Publicar a função de usuários

1. Abra **Edge Functions** e clique em **Deploy a new function → Via Editor**.
2. Dê o nome **`admin-usuarios`** (exatamente assim).
3. Apague o código de exemplo, cole o conteúdo de `supabase/functions/admin-usuarios/index.ts` e clique em **Deploy function**.
4. Na página da função, abra **Details** e **desligue "Verify JWT"** (às vezes aparece como "Enforce JWT verification") e salve. A própria função confere quem está logado; o verificador automático não entende as chaves novas e recusaria todo mundo.

Se preferir a linha de comando: `supabase functions deploy admin-usuarios --no-verify-jwt`.

### 5. Criar o primeiro farmacêutico (você)

1. Em **Authentication → Users**, clique em **Add user → Create new user**.
2. Coloque o seu e-mail e a senha `UPACONTROLE2026`, marque **Auto Confirm User** e crie.
3. No **SQL Editor**, rode (trocando nome e e-mail):

```sql
update public.perfis
set papel = 'farmaceutico', nome = 'Seu Nome'
where email = 'seu@email.com';
```

Os outros usuários você cria pelo próprio sistema, na tela **Usuários**.

### 6. Ligar o site ao banco

1. Copie a **URL do projeto** (botão **Connect** no topo do painel; use só `https://xxxx.supabase.co`, sem `/rest/v1/`).
2. Em **Settings → API Keys**, copie a **Publishable key** (`sb_publishable_...`). Em projetos antigos, a chave **anon** (`eyJ...`, aba *Legacy API Keys*) também funciona.
3. Cole as duas em `js/config.js`.
4. Envie para o GitHub. O Netlify publica sozinho.

Nunca coloque no site, nem mande por mensagem, a **secret key** (`sb_secret_...`) ou a **service_role**. Elas dão acesso total ao banco, passando por cima de todas as regras, e ficam só dentro do Supabase. Se uma delas vazar, crie uma nova em **Settings → API Keys** e apague a antiga.

### 7. Passar as fichas antigas para o banco

As fichas da versão antiga ficaram salvas no navegador de cada computador. Para enviá-las:

1. Abra o site novo **no mesmo computador e navegador** onde as fichas estão.
2. Entre como farmacêutico.
3. Vai aparecer o aviso **"X fichas salvas só neste navegador"**. Clique em **Enviar para o banco**.

Faça isso em cada computador que tinha fichas. Se uma ficha já estiver no banco, ela é atualizada, sem duplicar. Também dá para usar **Importar backup** com um arquivo exportado na versão antiga.

---

## Antes de usar com pacientes reais

- **Autorização:** são dados de saúde (LGPD). Combine com a coordenação, o farmacêutico responsável e a TI da prefeitura onde os dados ficam guardados.
- **Plano do Supabase:** no plano gratuito, o projeto pausa depois de uma semana sem uso. Para uso diário na UPA, o plano Pro evita a pausa e inclui backup automático.
- **Backup extra:** de tempos em tempos, use **Exportar backup** e guarde o arquivo num lugar seguro.

## Como foi testado

- `supabase/schema.sql` rodou num PostgreSQL 16 com o login do Supabase simulado: 37 testes de permissão (o que cada papel pode e não pode fazer, autoria do histórico, exclusão em cascata).
- O app foi testado no navegador com um Supabase simulado: login, senha padrão e troca obrigatória, migração das fichas antigas, criação de usuários, permissões de cada papel, "manter conectado" e a versão de celular.
- A função `admin-usuarios` foi testada com o Supabase simulado (login, permissões, criar, redefinir, desativar). Ainda falta testar num Supabase de verdade: crie um usuário logo depois de publicar.
