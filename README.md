# Jornada para a Irlanda - Sistema de Progressão Pessoal

## Visão Geral

Este é um site interativo de gamificação para desenvolvimento pessoal, inspirado no estilo visual do Solo Leveling. O sistema transforma a jornada de crescimento pessoal do Igor em uma experiência de RPG envolvente, com o objetivo final de trabalhar na Irlanda.

## Características Principais

### 🎮 Sistema de Gamificação
- **Sistema de Níveis e XP**: Ganhe experiência completando missões diárias
- **Evolução do Avatar**: O personagem evolui visualmente conforme o progresso
- **4 Fases da Jornada**: Estabilização → Construção → Expansão → Internacionalização
- **Sistema de Conquistas**: Desbloqueie badges especiais por marcos alcançados

### 📊 Acompanhamento de Progresso
- **Status do Aventureiro**: Monitore Saúde Física, Mental, Carreira e Finanças
- **Missões Diárias**: 8 tarefas baseadas no plano real de desenvolvimento
- **Mapa da Jornada**: Visualização das fases com progresso desbloqueável
- **Mensagens Motivacionais**: Frases inspiradoras que mudam diariamente

### 🎨 Design Inspirado no Solo Leveling
- **Paleta de Cores**: Azul escuro, dourado, verde esmeralda
- **Tipografia**: Orbitron para títulos, Inter para texto
- **Efeitos Visuais**: Partículas, auras, animações suaves
- **Interface Responsiva**: Funciona em desktop, tablet e mobile

## Funcionalidades Técnicas

### 💾 Persistência de Dados
- Dados salvos no localStorage do navegador
- Reset automático diário à meia-noite
- Sistema de streak para dias consecutivos

### 🎯 Sistema de Missões
1. **Acordar no horário (6:00)** - +10 XP
2. **Exercitar-se (mínimo 30 min)** - +15 XP
3. **Enviar pelo menos 3 currículos** - +20 XP
4. **Ler 10 páginas** - +10 XP
5. **Beber 3L de água** - +10 XP
6. **Anotar no diário** - +15 XP
7. **Manter NoFap** - +20 XP
8. **Dormir no horário (22:00)** - +10 XP

### 🏆 Sistema de Conquistas
- **Primeiro Passo**: Complete a primeira missão
- **Streak de Fogo**: 7 dias consecutivos
- **Guerreiro da Academia**: 30 treinos completados
- **Devorador de Livros**: 1000 páginas lidas
- **Primeiro Emprego**: Alcance nível 10
- **Sonho Irlandês**: Alcance nível 50

### 📈 Evolução do Avatar
- **Nível 1-9**: Iniciante (roupas casuais)
- **Nível 10-24**: Guerreiro (roupas esportivas)
- **Nível 25-49**: Aventureiro (roupas profissionais)
- **Nível 50+**: Mestre (terno irlandês)

## Estrutura de Arquivos

```
jornada-irlanda/
├── index.html          # Estrutura principal do site
├── styles.css          # Estilos CSS com tema Solo Leveling
├── script.js           # Lógica JavaScript do sistema
├── README.md           # Esta documentação
├── avatar_iniciante.png    # Avatar fase inicial
├── avatar_guerreiro.png    # Avatar fase construção
├── avatar_aventureiro.png  # Avatar fase expansão
├── avatar_mestre.png       # Avatar fase final
├── icone_saude_fisica.png  # Ícone de saúde física
├── icone_saude_mental.png  # Ícone de saúde mental
├── icone_carreira.png      # Ícone de carreira
└── icone_financas.png      # Ícone de finanças
```

## Como Usar

1. **Abra o arquivo `index.html`** em qualquer navegador moderno
2. **Complete as missões diárias** marcando os checkboxes
3. **Acompanhe seu progresso** através das barras de status
4. **Veja sua evolução** conforme o avatar muda de fase
5. **Desbloqueie conquistas** alcançando marcos específicos

## Tecnologias Utilizadas

- **HTML5**: Estrutura semântica
- **CSS3**: Animações, gradientes, responsividade
- **JavaScript ES6+**: Classes, localStorage, manipulação DOM
- **Google Fonts**: Orbitron e Inter
- **Design Responsivo**: Mobile-first approach

## Recursos Visuais

### Paleta de Cores
- **Primária**: #1a1a2e (azul escuro), #ffd700 (dourado)
- **Secundária**: #50c878 (verde), #dc143c (vermelho)
- **Acentos**: #c0c0c0 (prata), #ffffff (branco)

### Animações
- Partículas flutuantes no fundo
- Efeitos de shimmer nas barras de progresso
- Animações de hover nos elementos interativos
- Modal de level up com efeitos especiais

## Personalização

O sistema pode ser facilmente personalizado alterando:
- **Missões diárias** no HTML e JavaScript
- **Valores de XP** nos atributos `data-xp`
- **Mensagens motivacionais** no array `messages`
- **Cores e estilos** no arquivo CSS
- **Avatares e ícones** substituindo as imagens

## Compatibilidade

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Dispositivos móveis (iOS/Android)

## Inspiração

Este projeto foi inspirado no manhwa "Solo Leveling" e seus elementos visuais de progressão de personagem, adaptados para um contexto real de desenvolvimento pessoal e crescimento profissional.

---

**Desenvolvido com 💚 para a jornada de transformação pessoal rumo à Irlanda** 🍀

