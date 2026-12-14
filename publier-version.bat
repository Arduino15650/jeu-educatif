@echo off
rem Publie une nouvelle version de M Chute Libre pour Windows.
rem   1. envoie vos modifications sur GitHub ;
rem   2. GitHub fabrique le nouvel installateur (environ 10 minutes) ;
rem   3. les jeux installes se mettent a jour tout seuls au lancement suivant.
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo Dernieres versions publiees :
git fetch --tags --quiet
git tag --list "v*" --sort=-v:refname
echo.
set /p VERSION=Numero de la nouvelle version (ex. 1.0.1) : 
if "%VERSION%"=="" goto :eof
set /p MESSAGE=Qu'est-ce qui change ? (une phrase) : 
if "%MESSAGE%"=="" set MESSAGE=Version %VERSION%
git add -A
git commit -m "%MESSAGE%"
git pull --no-rebase --no-edit origin main || goto erreur
git push origin HEAD:main || goto erreur
git tag v%VERSION% || goto erreur
git push origin v%VERSION% || goto erreur
echo.
echo C'est parti ! Suivez la fabrication ici :
echo   https://github.com/Arduino15650/jeu-educatif/actions
echo L'installateur apparaitra ici dans une dizaine de minutes :
echo   https://github.com/Arduino15650/jeu-educatif/releases
pause
goto :eof
:erreur
echo.
echo Probleme pendant l'envoi sur GitHub : rien n'a ete publie. Lisez le message ci-dessus.
pause
