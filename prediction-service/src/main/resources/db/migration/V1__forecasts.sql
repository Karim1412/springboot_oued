create table forecasts(
 sample bigint primary key,code varchar(6) not null,risk varchar(12) not null,
 source varchar(15) not null,observed timestamp with time zone not null,
 level_cm double precision not null,next_rain double precision);
create index latest_forecasts on forecasts(code,sample);
