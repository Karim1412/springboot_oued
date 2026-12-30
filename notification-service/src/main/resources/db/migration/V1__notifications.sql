create table bulletins(
 id uuid primary key,kind varchar(30) not null,code varchar(6) not null,audience varchar(160) not null,detail varchar(250) not null,created timestamp with time zone not null);
create index by_recipient on bulletins(audience,created);
create table receipts(reader varchar(160) not null,bulletin uuid references bulletins(id), primary key(reader,bulletin));
