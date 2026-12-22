# Medidor de Rede

![Medidor de Rede: como está a sua conexão?](.github/capa.png)

Aplicação web que mede a qualidade da conexão entre o navegador e o servidor: download, upload, latência, jitter e perda de pacotes. Explica o resultado em linguagem simples e guarda os testes para relatórios.

Desenvolvi este projeto no meu estágio no CBPF (Centro Brasileiro de Pesquisas Físicas), com a mentoria e a revisão da equipe web.

> **Versão de portfólio.** Publicada com autorização. Endereços, faixas de IP e configurações de infraestrutura foram trocados por exemplos, e o histórico interno de commits não foi incluído.

## O que ele faz

- Mede download, upload, latência, jitter e perda de pacotes
- Compara a latência com a rede parada e com a rede em uso
- Mostra a rota entre o servidor e o usuário
- Traduz os números em tarefas reais, como videochamada e acesso remoto
- Compara o teste atual com os anteriores
- Gera relatório por dia, hora e tipo de rede

## Tecnologias

| Parte     | Tecnologias                                  |
| --------- | -------------------------------------------- |
| Interface | Nuxt, Vue, TypeScript, Tailwind CSS, Reka UI |
| API       | Go, Gin                                      |
| Banco     | PostgreSQL                                   |
| Ambiente  | Bun, contêiner com Caddy                     |

## Estrutura

```text
api/
  routes/        rotas da API
  controller/    recebe a requisição e devolve a resposta (fetch, insert, update)
  teste/         início, conclusão e busca de um teste
  diagnostico/   ping, rota e MTU
  rede/          validação do IP e identificação de rede interna ou externa
  relatorio/     consultas dos relatórios
  postgres/      conexão e schema do banco
app/
  pages/         medidor e relatório
  components/    peças da interface
  composables/   medição, histórico e chamadas à API
  utils/         regras de qualidade e textos
```

A medição fica nos composables, e os componentes só recebem dados e emitem eventos. Assim dá para mudar a tela sem mexer na lógica.

## Minha participação

Construí a primeira versão completa: a interface, a API em Go, o banco e os relatórios. A equipe web me orientou na arquitetura, no padrão de código e na infraestrutura.

## Equipe

- **Cecília Russano:** desenvolvimento da primeira versão
- **Gabriel Rosa:** criação do repositório. Depois desta versão, também ajustou o código ao padrão da equipe e atualizou as dependências no projeto interno

O histórico interno de commits não foi publicado, por isso estas contribuições não aparecem na lista de commits.

## O que aprendi

- Organizar uma API em Go separando rotas, controllers e regras
- Medir a rede sem que cache ou compressão alterem o resultado
- Validar o IP antes de rodar um comando de diagnóstico no servidor
- Modelar tabelas e consultas de relatório no PostgreSQL

## Como rodar

Você precisa de Bun, Go, [air](https://github.com/air-verse/air) e um PostgreSQL.

```bash
cp .env.example .env   # preencha POSTGRES_URL
bun install
bun run dev
```
