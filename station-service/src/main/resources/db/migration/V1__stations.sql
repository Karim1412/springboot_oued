create table stations(
 code varchar(6) primary key, name varchar(45) not null,town varchar(40) not null,
 lat double precision not null,lon double precision not null,
 watch_cm integer not null,alert_cm integer not null,critical_cm integer not null,
 version bigint not null, check(0<watch_cm and watch_cm<alert_cm and alert_cm<critical_cm)
);
-- Sites fictifs pour la maquette de Sousse. Les positions ne désignent pas des ouvrages réels.
insert into stations values
('HAM','Oued Hamdoun','Sidi Abdelhamid',35.798,10.605,100,150,200,0),
('KAN','Oued Kantaoui','Akouda',35.891,10.578,85,130,180,0),
('KBI','Oued El Kbir','Kalaa Kebira',35.874,10.494,95,135,190,0),
('MAS','Oued Masri','M’saken',35.778,10.501,90,135,190,0),
('MEL','Oued Melah','Sahloul',35.838,10.558,100,150,200,0);
