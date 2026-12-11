(function () {
    var header = document.querySelector('.header');
    window.addEventListener('scroll', function () {
        header.classList.toggle('rolou', window.scrollY > 10);
    }, { passive: true });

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
        var texto = 'Olá, João! Vi seu site e gostaria de entrar em contato. Meu nome é ' + nome + '.\n\n' + mensagem;
        window.open('https://wa.me/5531984180999?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
})();
