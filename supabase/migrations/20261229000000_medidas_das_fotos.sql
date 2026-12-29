-- Medidas da foto: a vitrine mostra cada peça na proporção real, sem cortar o produto e sem a página pular ao carregar.
alter table fotos add column largura int check (largura > 0), add column altura int check (altura > 0);
