# twtodos

Aplicação de lista de tarefas feita com HTML, CSS e JavaScript nativos. Usa Bootstrap 5.3.9 para o layout responsivo e salva as tarefas no `localStorage` do navegador.

## Funcionalidades

- Adicionar e excluir tarefas.
- Editar o texto das tarefas, salvando ou cancelando a alteração.
- Reordenar tarefas arrastando a alça ou usando as setas do teclado com foco nela.
- Marcar tarefas como concluídas ou pendentes.
- Filtrar todas, pendentes ou concluídas.
- Remover todas as tarefas concluídas.
- Persistir os dados localmente no dispositivo.
- Interface responsiva e acessível por teclado.

## Executar

Você pode abrir `index.html` diretamente no navegador. Se preferir, também pode servir o projeto por HTTP.

Com Python instalado, execute na pasta do projeto:

```powershell
python -m http.server 8000
```

Depois, abra [http://localhost:8000](http://localhost:8000). Você também pode usar a extensão Live Server do Visual Studio Code.

O acesso ao `localStorage` em páginas abertas como `file://` pode variar conforme o navegador. Se o navegador bloquear o armazenamento, a aplicação mostrará um aviso; servi-la por HTTP costuma evitar essa limitação.

## Estrutura

```text
twtodos/
├── css/
│   └── styles.css      # Estilos próprios da aplicação
├── js/
│   ├── app.js          # Interface, eventos e renderização
│   └── storage.js      # Leitura, validação e gravação no localStorage
├── index.html          # Estrutura semântica da página
└── README.md
```

## Arquitetura e armazenamento

- `index.html` contém apenas a estrutura e as referências aos recursos.
- `css/styles.css` mantém os estilos do produto separados dos estilos do Bootstrap.
- `js/app.js` controla estado da interface, eventos e renderização do DOM.
- A reordenação pode ser feita arrastando a alça de cada tarefa ou focando-a e usando as setas para cima/baixo.
- `js/storage.js` isola a persistência e valida os dados antes de usá-los; expõe o serviço em `window.TwTodos.storage` para permitir carregamento sem módulos ES.
- Não há etapa de build nem dependências locais: Bootstrap é carregado pelo CDN jsDelivr.
- As tarefas são armazenadas na chave `twtodos.tasks` do `localStorage`. Elas não são sincronizadas entre dispositivos ou navegadores.
- Se o armazenamento estiver indisponível ou os dados existentes forem inválidos, a aplicação informa o problema e não substitui os dados armazenados.

## Tecnologias

- HTML5
- CSS3
- JavaScript nativo, sem etapa de build
- [Bootstrap 5.3.9](https://getbootstrap.com/docs/5.3/)
