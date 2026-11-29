-- =====================================================================
-- 004_nostalbit_catalogo.sql
-- NostalBit: expansão do catálogo com a era dos anos 80.
--
-- Executar uma única vez, depois de 001_criar_tabelas.sql e
-- 002_inserir_dados.sql. Este script só insere dados; a estrutura
-- do banco não muda.
--
-- O que ele faz:
--   1. Cadastra 4 plataformas da década de 80.
--   2. Cadastra o gênero "Coleção Romário".
--   3. Marca com esse gênero os 20 jogos do catálogo original (002).
--   4. Cadastra 25 jogos lançados entre 1980 e 1989.
--   5. Associa cada jogo novo aos seus gêneros.
--
-- As chaves estrangeiras são buscadas pelo nome (que é UNIQUE em
-- tb_plataforma e tb_genero), e não por números fixos. Assim o script
-- continua correto mesmo que o AUTO_INCREMENT não comece onde esperamos.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Plataformas da década de 80
-- ---------------------------------------------------------------------
INSERT INTO tb_plataforma (no_plataforma, no_fabricante, nu_ano_lancamento) VALUES
('Atari 2600',    'Atari',    1977),
('NES',           'Nintendo', 1985),
('Master System', 'Sega',     1986),
('TurboGrafx-16', 'NEC',      1987);

-- ---------------------------------------------------------------------
-- 2. Gênero da coleção do professor
-- ---------------------------------------------------------------------
INSERT INTO tb_genero (no_genero) VALUES ('Coleção Romário');

-- ---------------------------------------------------------------------
-- 3. Coleção Romário: os 20 jogos do catálogo original
--    Neste ponto a tb_jogo só tem os jogos do 002, então todos entram.
-- ---------------------------------------------------------------------
INSERT INTO tb_jogo_genero (co_jogo, co_genero)
SELECT j.co_seq_jogo, g.co_seq_genero
FROM tb_jogo j
CROSS JOIN tb_genero g
WHERE g.no_genero = 'Coleção Romário';

-- ---------------------------------------------------------------------
-- 4. Jogos dos anos 80
--    Condições: 1 = Novo, 2 = Usado, 3 = Recondicionado (tabela fixa).
-- ---------------------------------------------------------------------
SET @atari  = (SELECT co_seq_plataforma FROM tb_plataforma WHERE no_plataforma = 'Atari 2600');
SET @nes    = (SELECT co_seq_plataforma FROM tb_plataforma WHERE no_plataforma = 'NES');
SET @master = (SELECT co_seq_plataforma FROM tb_plataforma WHERE no_plataforma = 'Master System');
SET @turbo  = (SELECT co_seq_plataforma FROM tb_plataforma WHERE no_plataforma = 'TurboGrafx-16');
SET @mega   = (SELECT co_seq_plataforma FROM tb_plataforma WHERE no_plataforma = 'Mega Drive');
SET @gb     = (SELECT co_seq_plataforma FROM tb_plataforma WHERE no_plataforma = 'Game Boy');

INSERT INTO tb_jogo (no_jogo, ds_jogo, nu_ano_lancamento, vl_preco, qt_estoque, st_ativo, dt_cadastro, co_plataforma, co_condicao_jogo) VALUES
-- Atari 2600
('Space Invaders', 'Ondas de alienígenas descem sem parar. O cartucho que fez muita gente comprar um Atari.', 1980, 59.90, 6, TRUE, NOW(), @atari, 2),
('Pac-Man', 'A versão caseira do fenômeno dos fliperamas: labirinto, pastilhas e quatro fantasmas no seu encalço.', 1982, 64.90, 5, TRUE, NOW(), @atari, 2),
('Pitfall!', 'Pitfall Harry atravessa a selva pulando cipós, crocodilos e buracos de piche atrás de tesouros.', 1982, 79.90, 4, TRUE, NOW(), @atari, 3),
('River Raid', 'Pilote um caça sobre o rio, destrua pontes e não esqueça de reabastecer. Clássico absoluto no Brasil.', 1982, 74.90, 7, TRUE, NOW(), @atari, 3),
('Frogger', 'Leve o sapinho até o outro lado da estrada e do rio sem virar panqueca.', 1982, 54.90, 3, TRUE, NOW(), @atari, 2),
('Enduro', 'Corrida de resistência dia após dia, com neblina, neve e noite. Ultrapasse os carros da cota para continuar.', 1983, 69.90, 5, TRUE, NOW(), @atari, 3),

-- NES
('Duck Hunt', 'Pegue a pistola Zapper e acerte os patos antes que o cachorro ria da sua cara.', 1984, 59.90, 8, TRUE, NOW(), @nes, 2),
('Excitebike', 'Motocross lateral com rampas, superaquecimento do motor e um editor para criar suas próprias pistas.', 1984, 79.90, 4, TRUE, NOW(), @nes, 2),
('Super Mario Bros.', 'Mario corre pelo Reino dos Cogumelos para resgatar a princesa. O jogo que salvou os videogames.', 1985, 129.90, 6, TRUE, NOW(), @nes, 2),
('The Legend of Zelda', 'Link explora Hyrule em busca dos fragmentos da Triforce. O famoso cartucho dourado, com bateria para salvar.', 1986, 249.90, 2, TRUE, NOW(), @nes, 3),
('Metroid', 'Samus Aran investiga o planeta Zebes sozinha. Exploração livre e uma das grandes revelações da época.', 1986, 199.90, 3, TRUE, NOW(), @nes, 2),
('Castlevania', 'Simon Belmont invade o castelo do Drácula armado com um chicote. Difícil, sombrio e inesquecível.', 1986, 229.90, 2, TRUE, NOW(), @nes, 3),
('Mike Tyson''s Punch-Out!!', 'Little Mac sobe no ringue contra lutadores cheios de manias até enfrentar o campeão.', 1987, 219.90, 3, TRUE, NOW(), @nes, 2),
('Contra', 'Bill e Lance encaram uma invasão alienígena em dupla. Ação sem pausa e o famoso código de 30 vidas.', 1988, 189.90, 4, TRUE, NOW(), @nes, 2),
('Mega Man 2', 'Oito Robot Masters, oito armas novas e uma das trilhas sonoras mais lembradas do NES.', 1988, 259.90, 2, TRUE, NOW(), @nes, 3),
('Double Dragon', 'Billy Lee parte para a briga nas ruas para resgatar Marian. Beat ''em up que marcou os fliperamas.', 1988, 119.90, 5, TRUE, NOW(), @nes, 2),
('Ninja Gaiden', 'Ryu Hayabusa escala paredes e enfrenta chefes em uma aventura ninja contada com cenas de cinema.', 1988, 169.90, 3, TRUE, NOW(), @nes, 2),

-- Master System
('Alex Kidd in Miracle World', 'Alex Kidd soca blocos, pilota motos e decide chefes no jokenpô. Veio na memória de muito Master System.', 1986, 99.90, 6, TRUE, NOW(), @master, 2),
('Out Run', 'Uma Ferrari conversível, a estrada à beira-mar e a escolha de qual caminho seguir a cada bifurcação.', 1987, 89.90, 4, TRUE, NOW(), @master, 2),
('Phantasy Star', 'Alis busca vingança viajando por três planetas. RPG com masmorras em 3D muito à frente do seu tempo.', 1987, 449.90, 0, TRUE, NOW(), @master, 2),
('Wonder Boy III: The Dragon''s Trap', 'Amaldiçoado, o herói se transforma em bichos diferentes para explorar um mundo cheio de segredos.', 1989, 229.90, 2, TRUE, NOW(), @master, 3),

-- Mega Drive
('Altered Beast', 'Ressuscitado por Zeus, o centurião vira lobisomem, dragão e urso para salvar Atena.', 1988, 79.90, 5, TRUE, NOW(), @mega, 2),
('Golden Axe', 'Machados, espadas, magias e montarias em um beat ''em up de fantasia para jogar a dois.', 1989, 119.90, 4, TRUE, NOW(), @mega, 2),

-- TurboGrafx-16
('Blazing Lazers', 'Nave contra um exército inteiro em um dos shoot ''em ups mais rápidos do console da NEC.', 1989, 239.90, 1, TRUE, NOW(), @turbo, 2),

-- Game Boy
('Super Mario Land', 'Mario visita Sarasaland no primeiro Game Boy, com fases de submarino e avião. Cartucho lacrado.', 1989, 399.90, 1, TRUE, NOW(), @gb, 1);

-- ---------------------------------------------------------------------
-- 5. Gêneros dos jogos novos
--    Pares (jogo, gênero) resolvidos pelo nome em tb_jogo e tb_genero.
-- ---------------------------------------------------------------------
INSERT INTO tb_jogo_genero (co_jogo, co_genero)
SELECT j.co_seq_jogo, g.co_seq_genero
FROM (
    SELECT 'Space Invaders' AS no_jogo, 'Ação' AS no_genero
    UNION ALL SELECT 'Pac-Man', 'Ação'
    UNION ALL SELECT 'Pitfall!', 'Aventura'
    UNION ALL SELECT 'Pitfall!', 'Plataforma'
    UNION ALL SELECT 'River Raid', 'Ação'
    UNION ALL SELECT 'Frogger', 'Ação'
    UNION ALL SELECT 'Frogger', 'Estratégia'
    UNION ALL SELECT 'Enduro', 'Corrida'
    UNION ALL SELECT 'Duck Hunt', 'Ação'
    UNION ALL SELECT 'Excitebike', 'Corrida'
    UNION ALL SELECT 'Excitebike', 'Esporte'
    UNION ALL SELECT 'Super Mario Bros.', 'Plataforma'
    UNION ALL SELECT 'The Legend of Zelda', 'Aventura'
    UNION ALL SELECT 'The Legend of Zelda', 'Ação'
    UNION ALL SELECT 'Metroid', 'Aventura'
    UNION ALL SELECT 'Metroid', 'Ação'
    UNION ALL SELECT 'Castlevania', 'Ação'
    UNION ALL SELECT 'Castlevania', 'Plataforma'
    UNION ALL SELECT 'Mike Tyson''s Punch-Out!!', 'Esporte'
    UNION ALL SELECT 'Mike Tyson''s Punch-Out!!', 'Luta'
    UNION ALL SELECT 'Contra', 'Ação'
    UNION ALL SELECT 'Mega Man 2', 'Ação'
    UNION ALL SELECT 'Mega Man 2', 'Plataforma'
    UNION ALL SELECT 'Double Dragon', 'Ação'
    UNION ALL SELECT 'Double Dragon', 'Luta'
    UNION ALL SELECT 'Ninja Gaiden', 'Ação'
    UNION ALL SELECT 'Ninja Gaiden', 'Plataforma'
    UNION ALL SELECT 'Alex Kidd in Miracle World', 'Plataforma'
    UNION ALL SELECT 'Out Run', 'Corrida'
    UNION ALL SELECT 'Phantasy Star', 'RPG'
    UNION ALL SELECT 'Wonder Boy III: The Dragon''s Trap', 'Aventura'
    UNION ALL SELECT 'Wonder Boy III: The Dragon''s Trap', 'Plataforma'
    UNION ALL SELECT 'Altered Beast', 'Ação'
    UNION ALL SELECT 'Golden Axe', 'Ação'
    UNION ALL SELECT 'Golden Axe', 'Aventura'
    UNION ALL SELECT 'Blazing Lazers', 'Ação'
    UNION ALL SELECT 'Super Mario Land', 'Plataforma'
) AS v
INNER JOIN tb_jogo j ON j.no_jogo = v.no_jogo
INNER JOIN tb_genero g ON g.no_genero = v.no_genero;
