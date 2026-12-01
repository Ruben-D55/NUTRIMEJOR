IF EXISTS(SELECT 1 FROM SportMenus) OR EXISTS(SELECT 1 FROM SportMethods)
 THROW 51000,'No se puede eliminar el módulo Sport con registros. Exporte los datos antes del rollback.',1;
DROP TABLE SportMenuVersions;
DROP TABLE SportMenus;
DROP TABLE SportMethods;
