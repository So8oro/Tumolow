--
-- PostgreSQL database dump
--

\restrict kU0XpwCw27ut7yl0zq8xs0YaC13smZ0NbcbArJEyAI0GQh5oyBifaERSObZafGe

-- Dumped from database version 17.6 (Ubuntu 17.6-1.pgdg22.04+1)
-- Dumped by pg_dump version 17.6 (Ubuntu 17.6-1.pgdg22.04+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: tumolow; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE tumolow WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE_PROVIDER = libc LOCALE = 'C.UTF-8';


ALTER DATABASE tumolow OWNER TO postgres;

\unrestrict kU0XpwCw27ut7yl0zq8xs0YaC13smZ0NbcbArJEyAI0GQh5oyBifaERSObZafGe
\connect tumolow
\restrict kU0XpwCw27ut7yl0zq8xs0YaC13smZ0NbcbArJEyAI0GQh5oyBifaERSObZafGe

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: daily_candles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.daily_candles (
    "time" date NOT NULL,
    stock_code character varying(20) NOT NULL,
    volume bigint,
    low bigint,
    open bigint,
    close bigint,
    high bigint
);


ALTER TABLE public.daily_candles OWNER TO postgres;

--
-- Name: minute_candles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.minute_candles (
    "time" timestamp with time zone NOT NULL,
    stock_code character varying(20) NOT NULL,
    volume bigint,
    low bigint,
    open bigint,
    close bigint,
    high bigint
);


ALTER TABLE public.minute_candles OWNER TO postgres;

--
-- Name: weekly_candles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.weekly_candles (
    "time" date NOT NULL,
    stock_code character varying(20) NOT NULL,
    volume bigint,
    low bigint,
    open bigint,
    close bigint,
    high bigint
);


ALTER TABLE public.weekly_candles OWNER TO postgres;

--
-- Name: monthly_candles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.monthly_candles (
    "time" date NOT NULL,
    stock_code character varying(20) NOT NULL,
    volume bigint,
    low bigint,
    open bigint,
    close bigint,
    high bigint
);


ALTER TABLE public.monthly_candles OWNER TO postgres;

--
-- Name: daily_candles_monthly_agg; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.daily_candles_monthly_agg AS
 SELECT bucket,
    stock_code,
    max_high,
    min_low,
    avg_close,
    total_volume
   FROM _timescaledb_internal._materialized_hypertable_7;


ALTER VIEW public.daily_candles_monthly_agg OWNER TO postgres;

--
-- Name: daily_stock_summary; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.daily_stock_summary AS
 SELECT day,
    stock_code,
    avg_close,
    total_volume,
    day_high,
    day_low
   FROM _timescaledb_internal._materialized_hypertable_5;


ALTER VIEW public.daily_stock_summary OWNER TO postgres;

--
-- Data for Name: daily_candles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.daily_candles ("time", stock_code, volume, low, open, close, high) FROM stdin;
\.


--
-- Data for Name: minute_candles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.minute_candles ("time", stock_code, volume, low, open, close, high) FROM stdin;
\.


--
-- Data for Name: monthly_candles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.monthly_candles ("time", stock_code, volume, low, open, close, high) FROM stdin;
\.


--
-- Data for Name: weekly_candles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.weekly_candles ("time", stock_code, volume, low, open, close, high) FROM stdin;
\.


--
-- Name: daily_candles daily_candles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.daily_candles
    ADD CONSTRAINT daily_candles_pkey PRIMARY KEY ("time", stock_code);


--
-- Name: minute_candles minute_candles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.minute_candles
    ADD CONSTRAINT minute_candles_pkey PRIMARY KEY ("time", stock_code);


--
-- Name: monthly_candles monthly_candles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.monthly_candles
    ADD CONSTRAINT monthly_candles_pkey PRIMARY KEY ("time", stock_code);


--
-- Name: weekly_candles weekly_candles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.weekly_candles
    ADD CONSTRAINT weekly_candles_pkey PRIMARY KEY ("time", stock_code);


--
-- Name: daily_candles_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX daily_candles_time_idx ON public.daily_candles USING btree ("time" DESC);


--
-- Name: idx_daily_candles_stock_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_daily_candles_stock_time ON public.daily_candles USING btree (stock_code, "time" DESC);


--
-- Name: idx_minute_candles_stock_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_minute_candles_stock_time ON public.minute_candles USING btree (stock_code, "time" DESC);


--
-- Name: idx_monthly_candles_stock_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_monthly_candles_stock_time ON public.monthly_candles USING btree (stock_code, "time" DESC);


--
-- Name: idx_weekly_candles_stock_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_weekly_candles_stock_time ON public.weekly_candles USING btree (stock_code, "time" DESC);


--
-- Name: minute_candles_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX minute_candles_time_idx ON public.minute_candles USING btree ("time" DESC);


--
-- Name: monthly_candles_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX monthly_candles_time_idx ON public.monthly_candles USING btree ("time" DESC);


--
-- Name: weekly_candles_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX weekly_candles_time_idx ON public.weekly_candles USING btree ("time" DESC);


--
-- Name: daily_candles ts_cagg_invalidation_trigger; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER ts_cagg_invalidation_trigger AFTER INSERT OR DELETE OR UPDATE ON public.daily_candles FOR EACH ROW EXECUTE FUNCTION _timescaledb_functions.continuous_agg_invalidation_trigger('2');


--
-- Name: daily_candles ts_insert_blocker; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER ts_insert_blocker BEFORE INSERT ON public.daily_candles FOR EACH ROW EXECUTE FUNCTION _timescaledb_functions.insert_blocker();


--
-- Name: minute_candles ts_insert_blocker; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER ts_insert_blocker BEFORE INSERT ON public.minute_candles FOR EACH ROW EXECUTE FUNCTION _timescaledb_functions.insert_blocker();


--
-- Name: monthly_candles ts_insert_blocker; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER ts_insert_blocker BEFORE INSERT ON public.monthly_candles FOR EACH ROW EXECUTE FUNCTION _timescaledb_functions.insert_blocker();


--
-- Name: weekly_candles ts_insert_blocker; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER ts_insert_blocker BEFORE INSERT ON public.weekly_candles FOR EACH ROW EXECUTE FUNCTION _timescaledb_functions.insert_blocker();


--
-- Name: DATABASE tumolow; Type: ACL; Schema: -; Owner: postgres
--

GRANT ALL ON DATABASE tumolow TO motutech;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT ALL ON SCHEMA public TO motutech;


--
-- Name: TABLE daily_candles; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.daily_candles TO motutech;


--
-- Name: TABLE minute_candles; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.minute_candles TO motutech;


--
-- Name: TABLE weekly_candles; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.weekly_candles TO motutech;


--
-- Name: TABLE monthly_candles; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.monthly_candles TO motutech;


--
-- Name: TABLE daily_candles_monthly_agg; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.daily_candles_monthly_agg TO motutech;


--
-- Name: TABLE daily_stock_summary; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.daily_stock_summary TO motutech;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO motutech;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO motutech;


--
-- PostgreSQL database dump complete
--

\unrestrict kU0XpwCw27ut7yl0zq8xs0YaC13smZ0NbcbArJEyAI0GQh5oyBifaERSObZafGe

