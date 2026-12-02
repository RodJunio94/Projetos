# twtodos

Aplicação de lista de tarefas feita com HTML, CSS e JavaScript nativos. Usa Bootstrap 5.3.9 para o layout responsivo e salva as tarefas no `localStorage` do navegador.

## Funcionalidades

- Adicionar e excluir tarefas.
- Marcar tarefas como concluídas ou pendentes.
- Filtrar todas, pendentes ou concluídas.
- Remover todas as tarefas concluídas.
- Persistir os dados localmente no dispositivo.
- Interface responsiva e acessível por teclado.

## Executar localmente

Como a aplicação usa módulos JavaScript, sirva os arquivos por HTTP em vez de abrir `index.html` diretamente como arquivo.

Com Python instalado, na pasta do projeto:

```powershell
python -m http.server 8000
```

Abra [http://localhost:8000](http://localhost:8000) no navegador. Alternativamente, use a extensão Live Server do Visual Studio Code.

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
- `js/storage.js` isola a persistência e valida os dados antes de usá-los.
- Não há etapa de build nem dependências locais: Bootstrap é carregado pelo CDN jsDelivr.
- As tarefas são armazenadas na chave `twtodos.tasks` do `localStorage`. Elas não são sincronizadas entre dispositivos ou navegadores.
- Se o armazenamento estiver indisponível ou os dados existentes forem inválidos, a aplicação informa o problema e não substitui os dados armazenados.

## Tecnologias

- HTML5
- CSS3
- JavaScript com módulos ES
- [Bootstrap 5.3.9](https://getbootstrap.com/docs/5.3/)
