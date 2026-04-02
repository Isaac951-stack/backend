@echo off
echo ==============================
echo   PUSH FOLDER TO GITHUB
echo ==============================

set /p repo=Enter GitHub repo URL: 
set /p msg=Enter commit message (or press Enter): 

IF "%msg%"=="" set msg=Initial commit

git init
git add .
git commit -m "%msg%"
git branch -M main
git remote remove origin 2>nul
git remote add origin %repo%
git push -u origin main

echo.
echo ✅ DONE! Folder uploaded to GitHub.
pause