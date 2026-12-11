(function () {
    var header = document.querySelector('.header');
    window.addEventListener('scroll', function () {
        header.classList.toggle('rolou', window.scrollY > 10);
    }, { passive: true });

    var botaoMenu = document.querySelector('.menu-botao');
    var menu = document.getElementById('menu');
    function abrirMenu(aberto) {
        menu.classList.toggle('aberto', aberto);
        botaoMenu.setAttribute('aria-expanded', String(aberto));
        botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    }
    botaoMenu.addEventListener('click', function () {
        abrirMenu(!menu.classList.contains('aberto'));
    });
    menu.addEventListener('click', function (evento) {
        if (evento.target.closest('a')) abrirMenu(false);
    });

    var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visto');
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-revela]').forEach(function (el) {
        observador.observe(el);
    });

    document.getElementById('formulario-contato').addEventListener('submit', function (evento) {
        evento.preventDefault();
        var nome = this.nome.value.trim();
        var mensagem = this.mensagem.value.trim();
        var texto = 'Olá, João! Vi o seu site e me identifiquei com a proposta de cuidado criterioso e estética natural. Meu nome é ' + nome + '.\n\n' + mensagem;
        window.open('https://wa.me/5531984180999?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
})();
