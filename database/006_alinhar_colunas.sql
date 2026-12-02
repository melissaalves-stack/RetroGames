-- Ampliar os campos de autenticação para o tamanho da especificação.
ALTER TABLE tb_usuario
    MODIFY ds_email VARCHAR(256) NOT NULL,
    MODIFY ds_senha_hash VARCHAR(500) NOT NULL;

-- Aplicar em uma base cujos registros já respeitem os limites da especificação.
ALTER TABLE tb_plataforma
    MODIFY no_plataforma VARCHAR(80) NOT NULL,
    MODIFY no_fabricante VARCHAR(80) NOT NULL;

ALTER TABLE tb_jogo
    MODIFY ds_jogo VARCHAR(1000) NULL;
