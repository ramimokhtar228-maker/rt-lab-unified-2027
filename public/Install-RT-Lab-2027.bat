@echo off
setlocal EnableExtensions
title RT Lab 2027 - Windows 7/10/11 Installer
echo =========================================================
echo   RT Lab 2027 Desktop App Installer (Online ^& Offline)
echo   Installs official RT Lab icon (replaces Adobe PDF icon)
echo =========================================================
echo.
set "INSTALL_DIR=%LOCALAPPDATA%\RTLab"
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"
set "ICON_FILE=%INSTALL_DIR%\rt-lab-2027.ico"
set "B64_FILE=%TEMP%\rt-lab-2027_icon.b64"
set "VBS_FILE=%TEMP%\rt-lab-2027_shortcut.vbs"
set "APP_URL=https://ramimokhtar228-maker.github.io/rt-lab-unified-2027/"
set "APP_NAME=RT Lab 2027"

echo [1/4] Extracting official RT Lab icon...
(
echo -----BEGIN CERTIFICATE-----
echo AAABAAQAQEAAAAEAIAAoQgAARgAAADAwAAABACAAqCUAAG5CAAAgIAAAAQAgAKgQAAAWaAAAEBAA
echo AAEAIABoBAAAvngAACgAAABAAAAAgAAAAAEAIAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAD9/f3/
echo /f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//v7+////////////////////
echo ///////////+/////v/////////////////////////+//7+/v/9/f3//f39//39/f/9/f3//f39
echo //39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3/
echo /f39//39/f/9/f3//f39//39/f/9/f3//v7+//7+/v/+/v7//f39//39/f/+/v7//v7+//39/f/9
echo /f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//7+/v/9/f3//f39//39/f/+/v7//v7+//7+
echo /v////////////j4+v/k5O3/ysre/7Cw1P+amtD/iYnV/4CA3v+Bgtb/jY3M/5+gy/+3t9P/0tLh
echo /+vr8f/7+/v////////////+/v7//v7+//7+/v/+/v7//v7+//39/f/9/f3//f39//39/f/+/v7/
echo /v7+//7+/v/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//f39//39/f/+/v7//f39//39/f/+
echo /v7//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/+/v7//f39//39/f/9/f3///////7+/v/t7fP/v7/U/4KCrP9MTYv/Jyd6/xERfP8ICI3/Bwil
echo /w4Pxv8YGuH/ERLR/wgIrf8FBpH/CQl8/xcWcf8wMHP/WVmH/5GRrf/Ly9j/8/P2////////////
echo /v7+//39/f/+/v7//f39//39/f/+/v7//f39//7+/v/+/v7//f39//39/f/9/f3//f39//7+/v/+
echo /v7//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/9/f3//f39//7+/v/+/v7//f39//39/f/9/f3//f39//39/f////7/+vv8/9HS5v+Dgrj/ODiK
echo /w4Odf8CAn7/BQaV/wsLq/8REr//FhbU/x8g6P87PvT/Ymf6/0RH9v8gIu3/FRfd/w8Qyv8ICbf/
echo AwSj/wEBiP8CAm3/FRRi/0REev+Tk7H/3Nzn//39/f///////v7+//7+/v/+/v7//v7+//39/f/+
echo /v7//f39//39/f/+/v7//v7+//39/f/9/f3//v7+//7+/v/9/f3//f39//39/f/9/f3//f39//39
echo /f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//v7+//39/f/9/f3//f39
echo /////v/7+/z/ysvn/2lpu/8cG5j/AQGW/wAAo/8EBKv/Dw+s/x4esP8xMLn/SEfJ/19f3f93eOr/
echo mJn0/7O0+P+np/X/hYXs/2ho3/9PTtH/NjbB/yIht/8UErL/CQmx/wICqv8AAJT/AwN5/yUlev93
echo eKn/1NTj//39/f////7//v7+//39/f/+/v7//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/+/v7//v7+//39/f/9/f3//f39//7+/v/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39
echo //39/f/9/f3//f39//7+/v/9/f3//v7+/////v/d3fL/dXXP/xkasv8AAKz/AQGl/wwLmP8oJpT/
echo Tkqc/25pp/+BeKf/hHib/4Ryiv9+aXn/dl9u/21XcP9gUZD/XVas/2NRd/9vWWv/d2F1/3poiP93
echo apr/bmWr/1xWsv8/O6z/Hhyh/wkHof8BAKH/AQGR/yAhi/+AgLj/4+Pu///////+/v7//v7+//39
echo /f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39
echo //39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7////+//f2+/+ko+j/
echo Li7M/wEBuf8DAp7/FROA/z85gP9tZY3/fXOI/3BjaP9aRD//SCwg/zscD/8yFQv/Kg8L/x8KE/8V
echo BCD/GxRs/1JRv/8SBj7/HwkS/ysPDf81FQ3/Px4S/0wtIf9cQ0H/bFxv/3FomP9hWqb/ODOZ/xEP
echo kv8CAZz/AgKd/zU1pf+sq9b/+Pj7/////v/+/v7//f39//39/f/+/v7//v7+//39/f/9/f3//f39
echo //39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7/
echo /v7+//7+/v/9/f3////+/+Li+f9oaOf/CwvL/wICof8iIH3/VE16/3Rrfv9tY2f/STs2/ywZD/8h
echo CwL/HggD/xsIB/8XBwz/EwYR/xAFGP8TDU//Dwxp/yUknP9rbev/ExF1/wkBKf8QBBn/EwYW/xUG
echo F/8cCAz/IgoF/ycOA/8vGg//SDk5/2ledv9rZJn/QTyM/xQSg/8AAZz/Dg6w/21ty//j4/P////+
echo //39/f/+/v7//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3/
echo /f39//39/f/9/f3//f39//39/f/+/v7//v7+//7+/v/+/v7////9/8XG+P89POX/AQG2/xoZg/9p
echo Z43/lY6U/3FlY/88LSr/Hg0M/xgIC/8cDBX/HQ8f/x8SLP8gFDr/IBdO/xoTWf8PClz/SUnC/z4/
echo zf8xMcf/RUXm/zs7yf8tLaL/GBNl/xcQW/8xKoX/IRVM/yATNP8dECX/HA0Y/xoJDf8cDAv/Nykp
echo /2NZaP9uZ4//PTmD/w4Niv8JCq//QkPK/8bG7v///v3//v7+//7+/v/9/f3//f39//39/f/9/f3/
echo /f39//39/f/9/f3//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//v7+//7+/v/+
echo /v3//fz9/6yr9P8iIdj/BASY/0pJiv+vqrX/nJCJ/0g3Lv8fDQz/GAgZ/xkKKv8dEDz/JRlN/ysi
echo Xv8yLHH/OTSD/zw5mP9EQrr/SUrO/zIzxf8/P9r/SEnl/x4eu/9YWN//LSy4/z49wv9EQ8j/PTmw
echo /zw2lP82L33/LSRm/yYcU/8gE0H/Ggou/xgHGf8cCwn/Oy0n/2xicf9mYJH/KymF/xISpv8vMNH/
echo rKvs//z8/f/+/v7//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3//f39//7+/v/+/v7/+/v8/5yb7P8UFL//ERCA/3h2mP+9trX/dWNX/ykV
echo Cf8XBwD/GAgA/xgJAf8ZCQP/GAgG/xYHCv8VBw//FAYU/xIGGv8PBSL/FQ1Q/yQih/8DAFb/NTWz
echo /2Nk4/8HBXX/EQ9u/wgCQ/8bFWn/KiOJ/w8EOP8UBiL/FQcb/xgIFP8ZCA7/GggJ/xkJBP8ZCQL/
echo GAgB/xUGAP8bDAb/SD9B/3Fsjv9FQZL/Ghuj/yor1f+cm/L/+vr9//7+/v/+/v7//f39//39/f/9
echo /f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7/+/v8/5aW
echo 5v8PD6v/IB94/5eUpf+ooZv/RDgv/xULBP8TDAj/FQ4L/xMMCf8RCgj/EQsJ/xELDP8RDBH/Eg0V
echo /xIOHP8TDiT/Eg4t/xIOOP8PDTj/DAs0/xkYfv83N7j/BwdM/w4MPf8RD0T/EQ5C/xEOPP8TDiz/
echo Eg0g/xEMGv8RDBb/EQsR/xEKDf8RCgn/EAoI/xAKCP8SDAn/EQwJ/xALB/8nIyL/ZGF7/19bpP8o
echo KLD/MTHl/5mZ9//6+v3//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//v7+//39
echo /f/9/f3//f39//39/f/+/v7//f39/5ub4/8PD6D/Kypz/6SfqP+Vin//TURA/z46Uv89O1z/S0lo
echo /1dWdv9OTWr/Q0Fd/0RDav9ISHj/Skt5/1BRhP9UVZL/VlaY/1ZXov9ZWbH/Vlak/0VFj/8iIo//
echo DxCg/zIyn/9WV7H/Xl67/1pZs/9VVab/VlWe/1JTk/9MTon/R0d//0FBcv8+PWz/QEBr/z8+Y/89
echo O1r/RkVf/0xKZv9PTWz/Pzxd/0dDV/9iYHX/d3S7/z48z/9FRPD/oKD4//v7/f/+/v3//f39//39
echo /f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3////+/6ys5/8UFKP/MC93
echo /6iiqP+Edmr/UEZB/0VDf/8PEIf/BQV9/wUFe/8DA3f/OjmB/2loiv8MDHD/EBB6/3Bvl/9FRX7/
echo FhZy/0tKjP9tbJ//Dg+M/0BAmf+Njbf/kZO5/2xtp/8QEZn/ISGe/35+uP+WlsL/g4Oz/ysri/8D
echo A4b/NzaH/4aGpv+MjKT/VFOC/wcHcf8/P4P/hIKb/3x7lf91c5H/KChy/wQEdf8nJYL/UU9r/2Be
echo cP+Rjs//Wljg/1lZ9P+urvj//f39//39/f/9/f3//f39//39/f/9/f3//v7+//39/f/9/f3//f39
echo //7+/v/9/f3////+/8bF7v8hIbj/LSyI/6umq/+Dc2f/VElH/0tKlP8LDKH/AACT/wABi/8BAYb/
echo AAB6/2hmlv+8ubz/FBRt/wAAff96eKz/z8zM/5qYpf/Rzc//dHOr/xARif+8vM3/i4u8/0tMr/9d
echo Xq3/CQmN/3V1sv+8u83/TU2k/6emyf+Xl7D/Bgd2/5+euP+ZmLH/a2qZ/8G/w/8eHm7/Z2WY/8XC
echo wv96eYr/vLm5/2Bejf8AAHD/AAB5/ycljv9VU3n/aWd2/6mo2v9lZeP/XFz1/8PD+f////3//f39
echo //39/f/9/f3//f39//39/f/+/v7//v7+//7+/v/+/v7////+/+Hh9P86Osf/Hx6d/6Sfrv+JdGT/
echo WUU2/3p3nP8XGc7/AADQ/wECxv8BAr3/AACy/y8vnP/Dws//2Nfe/3p6oP8DA47/Hx+i/8PD1/+m
echo pbH/w8PW/xwcqf8UFbX/zMzh/11eov8PD57/IyOS/wIDqf+IiNT/paW//w8PkP+Ghbn/q6vO/woL
echo m/+1tdL/aWmi/yYmjf/P0Nf/KSqJ/2trq//V1NX/i4qe/87Nzv9GRpL/AACR/wEBlf8AAKP/QD6s
echo /21mcP92aW//srHd/1tZ4/9iYfX/3d76/////v/9/f3//f39//39/f/9/f3//v7+//7+/v/+/v7/
echo /v79//f2+/9mZtb/Dw+m/4mEpf+JeW7/MxkH/yoXC/9qYGH/Tk2y/w0O7v8AAe7/AADk/w4Ozv+U
echo ldL/i4vR/0NDu/+2ttr/QUGg/wAAq/9kZMf/0dLo/2Zmw/8AAL7/AgLd/29v9f+5uuj/qqrZ/5WV
echo 3P8VFdv/Pj7x/7W28f+rq9n/trbs/05N4P8EBML/mZnV/1hYrv8gIaD/sLDR/yIilv9bW7L/xcXb
echo /6Cgvf+2t9f/NTWs/wAAqP8AALL/ExGq/19Zf/88Lib/KRII/5CAgv+fndr/Q0Hh/3h49f/19f3/
echo /v7+//39/f/9/f3//f39//39/f/9/f3//f39/////v+kpOr/DQ2y/19bl/+HenP/MhsM/yIOAP8g
echo DQD/KhcL/2VbXv9fW6//WFXW/1NR2f9QT8b/XFu1/0ZFpP86Opz/TEua/0JBkv8nJYn/IyGI/zw6
echo j/8eHIv/GRmh/zU1v/9QUM7/a2vU/2Fix/9JSrv/U1PG/11e0P9gYcz/ZmfJ/0pKxP8fHrj/Ghmd
echo /0JBm/9GRZj/PjyR/0tKjf86OYf/OzmA/0E/fP9GQ4H/S0mO/0ZDof9JRqf/Pzye/1RMcv84KiH/
echo HAoA/yANAP86IA//oZWd/3x6z/8wL97/pqb3/////f/9/f3//f39//39/f/9/f3//f39/////v/h
echo 4Pj/Ly/G/zEulf+Jf4H/PSgb/yQOAP8kDwD/JQ8A/yYOAf8xGA7/STEr/1U7Pf9VPD3/SzUt/z8v
echo J/9STEz/XFlb/15cXf9iX2X/WVdg/0A9SP8tJiz/Qz9T/zs5Uv8kISr/LiUh/zAnJf9MSE7/UU9a
echo /0M/Qf9JQkP/Wlhj/19ebP9cW2//TUpg/zc1Q/8nIyf/NCom/0xHSP9kYmP/cW9u/2FfXv89Ozv/
echo IB0c/zQoIf9FMyf/TDcp/0QvJf80IBf/JA0C/yMOAP8kDwD/JA4A/0w1J/+sprr/T0/B/0FB4v/d
echo 3fr////+//7+/v/+/v7//v7+//7+/v/+/v3/f3/g/w4Onf90bYb/UUE6/yAMAv8eDAb/HQsI/x8N
echo Df8jERf/IxEc/x0LGf8XBxf/EwYU/xcHB/8aCQD/i4OB/8vFxf+xrKv/tK+u/7q1tf+JgoL/KRoS
echo /5iPjf/FwMX/dXJ6/2tpbv9mY2j/raip/6ymqP85KyT/ZVtX/765uv+noqX/mZaZ/6mmpv/CvLz/
echo b2pq/yEUDv+ZkpL/trO0/6Ohof+ppqb/wb29/2FdXv8SBQD/FQcN/xIFE/8XBxj/Hg4e/yIQHP8f
echo DRD/HQsJ/x0LBv8fCwL/bFxa/5yawv8pKrz/f3/r//39/f/+/v7//f39//7+/v////7/2Nj1/yEi
echo vP9BPoz/dWpk/ygYKP8bEkr/GxRe/x0Xe/8mIZD/PDek/0tJsf8oJ7H/FBOy/xIRqf8VDUD/HAsA
echo /5qUkf/x7u7/bGZl/yQVDP8xHBD/MBoN/ykPAP9ZQjT/5N/c/+np6f+ko6P/0M3N/+vo6f99cWv/
echo Jw0A/3FlXv/h3t3/qqeo/3V0d/+SkZL/4N7d/46Jh/8hDwT/Rz46/3Z0dP+Lior/trS1//Hw8P+S
echo jIn/GQoF/xsWdf8SEqv/GRiy/zk2s/9EP6v/KCOW/x4agP8dF2L/HBRK/y4dLP+flJj/aGi1/y0u
echo xv/R0fP////+//39/f/+/v7////9/4KC4P8PDqL/enOL/0g3LP8mEAP/JhEM/yUQEP8jEBj/JBAl
echo /ycTM/8rGDn/JRMw/yMSKv8lEyj/JBAQ/x8MAP+clZL//////2xnZf8cCAD/KxEA/y8TAP80FQH/
echo OxkB/6OOfP/19fT/lZSU/+Hh4f/EwL7/QCUU/zISAP9yY1z/7+3t/769vf+FhIX/sbGx//Ly8v9n
echo YV//KRID/6ujn//19PX/tLS0/5eXl/+EhIT/Mion/xwKAP8jEh3/IxMr/yUUMf8sFzv/MBg6/ywV
echo K/8rFRz/KRMQ/ycSDP8mDwP/XEk+/6ilvv8qK6r/eXnb//39/f/+/v7////+/+bm+P8uLsT/PjuZ
echo /3dtbf8nEwX/IQwA/yENBf8qFhL/Lx8Y/zAkHv8rIh//Ixsb/x0UFP8ZDgz/GAsD/xkJAP8aCQD/
echo kImF/+zq6v9oYFz/JQwA/zUWAP87GAD/ORgB/zIUAP9GKhf/xr+7/+3s7P/h4OD/WExF/y4RAP8w
echo EgD/aVlR/9fT0//Ixsb/srG0/8rJyv/n5eX/cmdi/zMWAP+nlIT/6+no/8C/v/+9vb3/xsbF/0xH
echo RP8YBwD/Ig0A/yMOAP8kDgD/JA4B/ycPAv8tEQH/LhIA/zcZAv8uEwH/Jw8A/y0WB/+bkZL/aWmw
echo /zAxvv/d3fX////+/////v+qqun/Dg6s/3Rul/9FOTX/GQgA/y8hK/9mWn//eHGw/1ZTsv87OrX/
echo LSyy/yUkpf8gH5v/HhyP/x0bff8ZFlz/FQ86/zUvRf9RSU7/OCgg/ywRAP83FwD/OhgB/ywRAP8e
echo DgT/GAwE/zUuKf9QTUv/Qz48/xkOCv8ZCwP/IQwA/zYlGv9URj//XU5F/2hWTP9pVkv/VUA0/zMZ
echo Cf8uEgD/Oh8L/1JANv9cU0//VE9N/0ZCQf8pIyH/FwgA/yMOAP8mDwD/JQ8A/yUPAP8sEQD/VCoH
echo /207Dv9dMQr/RCIH/zEWA/8mDgD/YE5E/6elu/8gIaf/m5vl/////v/7/P3/YGDV/yYlo/97dIb/
echo IBQU/y4mVv83M7X/PD7n/0BE+P8qK/v/JSXr/yMhvP8YF4v/ExJq/xEPWf8SEFH/FRBL/xoTR/8h
echo FUD/IhMx/yMQI/8sExP/MRQD/ygPAP88LTf/WVaS/0FBkP8zMnv/Kylj/y4rXf9KSFv/IB0b/wsD
echo AP8NBAD/DwMA/xcGAP8kCwD/MBEA/zoWAP87FwH/MRMB/x8LAP8UBgL/IhoY/09KSP+RjY3/a2dm
echo /xUHAP8lDwD/KhAB/ykRAf8rEQH/MRQA/249EP+UUxf/USIB/zoaA/9ZMg//OBoE/zIdD/+tpqX/
echo SEil/1JT0P/29vz/4eH3/yoqw/9ZVqf/W1Rg/zQtV/8rKM//AgPv/wsO/P9PUPD/bGOp/z0vSv8f
echo Exf/Mi1Z/yQiZ/8qKFn/Li1U/zQxUv8pISP/JQ0A/zcWAf87GQX/OBgI/ysRAf8yIin/ZGC9/yYn
echo 9v8GBuj/AwO2/wIChv8bG3H/Sklj/zo5X/8nJmv/EhJg/woIO/8IAxX/DwUC/yEMAP87GQH/RBwC
echo /zETAP80Jh//enV0/7azsv/k4+L/9fT0/3p3df8WBwD/KRAB/ywSAf80FgL/MxUB/zoYAP9kNAv/
echo cTkM/2oxBf9LIQP/QyEG/zAVAv8kDQD/hXlx/4OCtv8jI7v/1dX0/7Oz6/8YF7X/hIGv/0ZAS/9T
echo ULz/CAn3/wAC/f8fIOL/PzNl/ywUGP8gCwP/Hg8G/zo2i/8FBcP/BQXD/wYG0/8mJ9X/QjtQ/ykP
echo AP9CHAH/RR0B/zQVAP8qGRX/TEiZ/yIj3/8AAdj/AAHN/wcHrP9EQ4z/YWCf/zo5nf8ZGZf/FRWZ
echo /xYWp/8bHaf/GRqO/xYWUf8QChj/IAwB/z0aAf8wEQD/Wk9J/9vX1v/u6+r/9vPz//Hw8P9zcG7/
echo FwcA/ysRAf8wFAH/SSIE/1EnBv9WLAb/eUcY/4ZOHv9WKQf/RyEF/1w2EP89IAf/Jg0A/1hHO/+v
echo rL//HByq/6Sk6f9+fuD/Jia0/5KOqv9KREz/bW3n/wkK/P8EBvf/GRBx/yMMBP8nDwL/Iw4A/yAR
echo Bv88OIv/AgLA/wEBv/8AAM3/GBnX/z44T/8rEAD/RB0B/zgXAP8oFg3/RD5//yEiyP8BAbz/AAGr
echo /wUFk/9fXrn/bWzj/yUlxP8ICL7/AACm/wAAm/8AAMb/EBLg/0dJ4f84ONb/KCiQ/xQOIf8lDwD/
echo Kw8A/1tQS//KxcT/083M/93Y1//g29r/bmtq/w4DAP8iDAD/MhQB/zsZAf9QJwb/ajsN/0shAv9O
echo IwT/bUQW/1YvC/84GgT/QSEH/2Y7EP9JLBj/ubK0/zQ0pP9tbdr/Tk7V/0REuP+GgZb/Rzw8/5KS
echo 6v8pLP7/DAzS/xkIHv8pEAD/LBIB/ycPAP8iEgb/PzyP/wICv/8BAbj/AAC9/xYXxP88Nk3/JA0A
echo /zMUAP8nEwj/OzVt/x8gwv8CArb/AAGl/wAAjP88O3j/WFjD/0JD3f87POL/AgOe/wEBcf8BAXH/
echo AQGP/wIDzf9MTvf/s7T8/05P5P8vLm//FQsF/x8JAP9aUEv/uLGv/7atqv+/uLX/xb68/3Rwbv8s
echo Jir/HxYa/xgJA/8jDAD/OhkC/1ImBP9CHAH/RR0A/2IyC/9OJAX/OBcA/zkYAv9eMw3/ORoF/6Wc
echo l/9WVan/Q0LM/ywsyv9jY7//dW9//zIgH/+npNL/V13//xsaqv8eCwr/LhIA/zEUAP8qEAD/IxIG
echo /0NAkv8DA8X/AQG8/wAAvf8VFcD/NTJK/w8EAP8ZDAT/NzBe/xsazf8AAcz/AAG1/wAApv8ODXn/
echo UE2G/xISq/8WGNf/BgeZ/wABb/8BAWj/AQFn/wEBcf8BAJP/BATP/11d9f90dvj/QkLA/zUxMv8P
echo AQD/WFBM/7Copf+kmZX/ppyZ/6uinv94cnD/gHd2/6mkrP+HhJL/RkBH/y4bEv9AHQT/NBUB/0oh
echo A/+RWCH/dz8V/00hAv9RJwj/ZTgP/ysQAP+Jfnb/cXCw/yUmxP8XGMj/dnXD/19YZP8gCwj/in2T
echo /25x/P8gHab/IAwO/zMUAP81FgD/LhIA/yUTBv9HRJT/BQXM/wEBwv8AAcP/Dg7A/y8tZv8iH0f/
echo MC5i/yYlzP8DA/D/AAHZ/wABxP8JCaz/ODVo/zc0jf8AAKr/AQGs/wAAgv8BAX//AQF8/wEBdv8B
echo AXL/AQF3/wABkP8DBMH/JSfr/y0t3v9XVmr/BwAA/1VPTf+1ran/n5OP/5mOiv+bkIz/Yl5j/yop
echo RP9+fIP/1dTU/97c4P+clqL/TEZR/zAdFf85GgP/TCIF/3M4Dv+gYiL/bDkO/1krCf8xEgD/cmVc
echo /4KAs/8SE73/ERPH/359v/9OREz/HwoA/1A2P/+IgNv/GxnJ/x4PKv81FQD/OxgA/zIUAP8mFAb/
echo TUuW/wcH0f8BAcr/AQLY/wUG5v8XGNn/LzLb/0NG4v8zNvf/EhL5/wIC7v8BAdn/Bgar/01Lbv8y
echo Mar/AAC5/wEBt/8BAar/AQGl/wEBm/8BAY//AQGC/wEBd/8BAXX/AAGA/wEBrv8ODtD/VFJ4/wwE
echo AP9XUU//19LR/7WrqP+Zjor/k4iD/19bXf8QCzj/GRZo/ygoZ/9wb33/saup/6adoP9yaGz/PjQx
echo /ykUCf9BGgH/eUAP/1cnA/9IHwP/LxEA/2FTSf+HhLD/Cwu7/xcaxf+Afrf/RDg8/yEMAP8vEgz/
echo gV5t/15X3f8hGnX/LxQE/z8aAP82FgD/KBQG/09NmP8JCeL/AQHu/wEC9f8BAvj/CQr9/yEk/f9F
echo Sf3/VFj8/zAy/P8LC/n/AADp/wAAxf9KSoH/NTXC/wMD2f8FBef/AQHZ/wEBzf8BAbv/AQGn/wEB
echo lP8BAYb/AQF5/wABbv8BAW7/Cwub/0M/ZP8RBQD/WVJO/+nm5f/k397/t66r/5WKhv9fWlf/FQcB
echo /ycWI/8pIn7/FBOb/yIhbP9oZG//kIeD/42Cf/96bWj/VTUj/2oyBv9CGwH/SSEF/zEUAP9TRj//
echo gn+q/w4Ou/8cH8P/g3+1/0I0NP8jDAD/KREB/0kgEP+hcW7/WE2x/yEUNv8yFAD/NRUA/ycUBf9U
echo Up3/FBT5/wME+v8AAvn/CQvr/zIz0v9NTd7/Zmjl/4eI6v9zdOj/Skvq/yAg8v8AANb/OTiA/0hH
echo wv8sLO//LC35/wIC9/8BAez/AQLW/wEBvv8BAaf/AQGU/wABgv8HBn7/BQRr/x4djv9UTmH/FAUA
echo /1xTTv/r6ej/8O3s/+Hc2/+5sq//Y15b/xwKAP8vEgD/MRYJ/zgpY/8lIsT/Cgmf/zo2av+PiYr/
echo y8XC/8a7tv9+XUn/QBwE/zkZBP8nDwD/STw+/3t5rv8NDrv/HyDB/46Mvv9IOzj/JQ0A/ysSAf8z
echo FAH/bDQH/6JqTv9WQXb/IA8e/ygPAP8mEwX/WVig/yUm+/8LDPv/AAH8/xAR3f9EQFv/QzQw/1U9
echo Nv9dQjf/WkA2/1ZDQ/9gWpP/LCza/xcXk/9jY6b/ISLv/5CT+v9CQ/j/AAD5/wEC6/8BAtD/AQK2
echo /wABoP8DA4r/MCuv/yUhq/9DQJ3/QDYx/yEKAP9eU03/7+3t//b08//q5+b/19LR/2tmZP8eCwD/
echo OhgB/zsYAP8yFAP/PyxM/0xJ1v8qKtb/IR2B/42Glf/z8vH/4d3c/2pYT/8fCwH/GwkA/0s+Q/+D
echo gbr/CQq//xwew/+Yl8n/V0pF/ycOAP8sEgH/LRIA/0YgBP9hLAT/eUYn/1Q5R/8hERn/IBAG/2hm
echo pf9SVPz/Njf6/yMk+v8sLd//OzNI/ycNAP9BGQD/TR8A/08gAP8+FwD/Mh8V/0VBp/8ICLn/VFSB
echo /0VH1v+2t/v/vr/6/xgZ+f8AAff/AQLg/wACwv8AAKf/JCOm/4F/3/9BP77/WFJ1/y4XB/8uEAD/
echo X1NO//Hx8P/6+vn/8e7t/9vX1f9qZmP/HAoA/zgXAf88GAH/NRUB/y4RCv9NN17/XFfX/w0N6P8c
echo FZj/ioGV//Tz8v/QzMv/RDg1/xMDAP9USU7/iIbD/wcHxP8fIsj/mJfS/2lfVv8oDwD/QCAG/0wn
echo Cf9NJQb/TiUF/00iA/9bLRD/Syon/yoVGf9VSVL/ZFt0/1pSb/9QSmv/SkNh/y8jJP8dCgD/Jw8A
echo /y0RAP8wEgD/KQ8A/x0PCf8nI4j/AwPX/xgYjv9sbaL/foDt/+/v/P9VVfj/AAD5/wEC6P8CAcj/
echo AACt/3R00f+WleP/VlOd/yojIv8ZBgD/GAQA/1hRTv/z8/L//Pz8//X08//h3Nv/aGVk/w0DAP8c
echo CQD/IAsA/yELAP8nEAL/KxAL/0YxS/9MSNv/Bwfw/x8an/+PiJf/3djW/5ONjf8XDQj/X1df/4CA
echo wv8PD8j/LzDQ/4mI1P9/dm7/LRIA/1cvC/9uQRj/VjET/04pC/9NJgf/RB4F/0EcBP81Fw7/Jg4G
echo /xwKAf8fFRn/HBYc/xwXGf8eGBr/Ih0e/yYhI/8oIif/Ihsk/xgRJP8dGVD/ExK6/wEB7P8AAMj/
echo Pj6C/3d5wf/Fx/j/lJT5/wEC+f8BAuj/AQHJ/wsLwP9sber/Y2K7/1FNV/8/PED/Qj4+/zo2Nf9u
echo a2n/8/Lx//7+/v/5+Pj/5eLg/3VxcP83MzL/RD89/0A7Of80Liz/Gg0H/ycPAP8sEAv/ZFB2/0JB
echo 9f8DA+r/KSeR/6Ofov+xqqj/Mywr/25pc/9ra7v/IiLR/0lJ2v9sa83/lY+K/y4UAP82GAH/ORgB
echo /105F/9PLQ//MRMA/y8TAf88GwT/Jw8B/xkJAf81Lkr/PTy5/x0cs/8eHan/IB+k/ycnq/82N7n/
echo SUvC/1BSvP9OULj/Sk3T/yoq9f8MC/j/AQHu/wUEt/9gX4z/gIHb/62u+f8XF/b/AAHi/wABxP8N
echo DdX/RkXT/1hVaf+Efnz/v7i8/9DMzf/X1dP/3NrZ//j4+P/+/v7//Pz7//Du7P/LxsT/wLm4/7y1
echo s/+tpqP/npeV/1BLSv8WCAH/Jg4C/zUdIv9tZr7/ERL+/wQEzf9cWYf/ycTC/09KTP+Cfor/TU2y
echo /0ND3f9zdeT/TEzA/6ejpv8uGQn/NBcC/y4UAP9BIwn/Ox8I/ycPAP8iDQD/KhEC/xoJAf8xKkf/
echo TUzQ/yAh+v8EBPz/AAD2/wAA7/8AAPT/Bwj6/yAi+/9DRvz/am/9/3h9/v9SVfz/KCn7/wwN+v8d
echo HuT/QT1z/316m/+Jiuv/ODnz/wAA2P8AAML/HR3V/1ZSff9tZ2T/sKak/8nBv//j3t3/9/X0//7+
echo /v/+/v7//f39//39/f/49vb/7eno/9rU1P/Evbr/s6qn/6yjoP+clpT/OTMy/xUGAP8dCgP/Vk2B
echo /yQk/f8AAe3/OzmZ/9bT0v9XU1b/lJGg/y8vqv9xcer/pKbx/zQ1vf+qp7f/Oyoe/zUYAv85HAT/
echo UDES/0UqD/8sFQb/JxEE/zAWB/9LP1L/YWHT/09R/P8yM/3/HB38/w8R+f8MDvL/Cgvz/wsN+P8a
echo HPv/NDb7/1db/P99gv3/en/9/1db9/9YWNz/ZV+K/yweGf9WRTv/lZTM/0dJ7f8AAM7/DA3I/1RS
echo oP9dWFX/oZiV/7qyrv/Sy8n/5+Pi//j29f///////////////////////f38//Tx8P/j3t3/zcbE
echo /7u0sP+xqKX/r6ek/5KMiv8oIiD/DwQA/y8qhP8TFPv/AADx/0VDtv+9ubf/TEZH/5eTqf8aG6v/
echo pqbz/9LT+f83OMb/k5G8/1ZKQ/85GwT/RCMI/y0VA/8hDgL/QyYP/zUaB/8zJB7/fniM/3x5pf9z
echo cKT/amii/2FgoP9bWqD/VlWd/1FPm/9RUJv/WVic/2FfnP9pZ5z/c3Ge/3Nwl/9lXXX/U0A7/zwf
echo Cf8tEgD/JxID/42Af/9hYuL/AgPJ/0hHv/9MSVD/amhm/46Li/+TkJH/mZeX/5+dn/+kpKT/qKep
echo /6ioq/+pqKv/qKir/6emqf+joaX/nZuf/5aTl/+SjpD/j4qL/42IiP+NiIj/U1BN/woGIf8KCL//
echo AgLv/wQE5f9/e8b/bWZi/1xUUv95dqP/IiO9/9bW+v/x8v7/WlzY/2RjtP94cXL/NBoI/0EhCv8x
echo GAb/IA0A/y8XBf8uFgT/JRAE/yEPBf8lFAj/JBUK/yYWDP8bDwb/FwwE/xYMBP8XDQT/HRAF/x4Q
echo BP8hEAT/KBID/zEWAv9BHgT/TigN/zgZA/8qEQD/NRgC/ywTAv9VPSz/iYXF/yIiy/9pZ5L/EhEf
echo /wUFFf8FBSr/BgU1/wUFJv8FBC//BQUk/wUEL/8FBCr/BQQ3/wUEK/8IBjz/CAU4/wkFKv8JBSv/
echo CgUw/wsGIf8LBRT/DAcP/xAOLv8KCZT/AQHh/wME5f9UVN7/gHqE/yQYE/+Gfn7/Q0GW/1BP1f/3
echo 9/3////+/5WX7P85Orn/k4+h/zsnHv9OKhH/NxwL/ygRAv9jPR3/US0R/yQOAP8hDAD/UTUh/21P
echo OP90V0P/RC0d/zAbDf8wGwr/NRwJ/z4fCP9LJQb/XS4H/3M/Df+NVBv/tHY2/8yXZP+cZC//az0W
echo /3xLJ/98SSz/Wi8r/4t6jP9oaNL/T0lV/xgOKv8cFDD/FBBF/wgGWf8BATv/BwZu/wUDOv8EBHL/
echo AgJQ/wgHhP8HBU7/Ix+c/xYSf/8QC0//CQQ1/wcDQv8ODFj/JiRW/zAveP8YFr3/AgPt/xMU9f9Z
echo WNb/b2h2/yQWDv84KyX/ko2Y/xgYmP+Wlur////+/////v/R0fn/NzjL/4mGwv9cUFX/TywX/00s
echo F/9IJA7/YDQY/zcZBf9YLw//bzwR/2g7GP+dbET/1rCO/7eNaf+geFj/glc3/5tqQv+udkP/u3Yz
echo /8FpEv/UfBn/5pIq//KyU//52Zr/7LNi/8yCOv+eYDH/ckAw/1EmWP9dS1r/o6G8/x8cQP8OCVb/
echo FA1H/zAkTP9EN2L/NS1U/yoka/8YFVj/Dw5x/wYGX/8PD4T/CAdm/yAgoP8KCHn/Cghw/wsLf/8a
echo GpX/RUbK/29z5/9cX/L/REX6/0xK5f9hWp7/Rzk+/x4MBf8cCQD/b2Re/2lmkP8hIbT/2dn5////
echo /v/+/v3/9vb9/29w4/9UVMz/ko2o/0ktJf9PMB//LBUH/y0VBf9oNxD/e0AR/2U0Df9+Sxf/bTcL
echo /5FVIf+GUyb/f15F/040Iv89JhP/RisX/2I2E/+GQAz/sE8L/7xPBv/IVgn/12gX/7tVD/+cQwX/
echo j0EH/3c3JP9ZLYT/JhpB/2Vegf8GBnD/BQaQ/wwKdv8WE4P/JiKe/yQZXv9GOIv/UD1r/1dHk/9Q
echo RJn/SkGs/0dAtf9NTc7/ODnX/yoq1/8gIdr/JyfZ/0RF3v9qa+//Y2K8/0tDmf85KWT/IxAb/xwI
echo Bf8dCQD/NSIY/5GKjf8pJ4j/Z2fa//z8/v/+/v3//f39/////v+/wPb/PD7X/5+d3P9mVWL/XTgt
echo /zcbEP8uFAf/f0IT/04lBv8tEgH/TyoL/z4bA/9TIwH/XCoE/4lkRv9aRTf/NB0L/xkKAv9FIAb/
echo p2AY/9ySOv/un0D/8J0//+p8E//GSgD/qkMC/5lDBf+bUzL/f1Oe/xEIRP8zKoH/Ghqb/w4Omf8o
echo H47/LSiX/zExuP8AAHj/LS26/xcRXP8hHqf/GBJ9/z0zrP9CKXL/Wk2//1BQ5v8rJJn/Ihln/xgS
echo ZP8eGof/MzLX/yIdiv8SBCv/JBE7/ysXTf8eCwf/IgwB/2daVP9xbI3/Fxen/8PD9P////7//v7+
echo //39/f/+/v7/8vL8/3d57P9hYef/s63G/2pEWP9WMC//PhsS/5BOG/9DIAf/JQ8B/2I8Fv9EIgf/
echo XTAL/2IyCf+phGX/tJmE/2tEJ/8jEAX/UTEc/2EzGf+iWxz/67NN//3xtP/50Xz/530j/7dFA/+F
echo LwD/j1Es/7+Rpf9VLWr/XlCu/zAwp/8PEJH/NCqN/0pDmP9BQr7/AQB5/z06vf8iGmb/MTC4/wQE
echo if9HQMb/RCVr/zwjk/90bO7/Mi6//xIJe/8SClf/EQlO/yEfqP8/PdX/GwxU/x8MHf8jDyH/JxAp
echo /zYjJf+Gf4T/JyaD/15e2P/4+P3//v7+//7+/v/9/f3//v7+/////v/Ky/j/U1Ty/7Ky9v+3n8r/
echo iVaC/0kjJv9tNxL/iEUL/0IiCP8kEAX/LhQD/zgZA/8rEQH/YkQr/4ZZL/84HQj/OiIM/4VvXf/A
echo raH/dUIj/45KGP/akz//6apV/9GHOP+4XBj/jjMA/5dUHf/YllD/h0Ef/31oov83OKv/DxCD/0I0
echo iP9jWJr/S0zA/wAAd/9JQr//SDF2/0lGwf8DBHv/UEW7/2lCZ/81GF7/X1DN/2xr9P8fGq3/EAlv
echo /w4IV/8eHqD/NDHD/xsMWP8hDSv/HgoJ/yEOEf9kWF7/WFV//xwdqf/Jyfb////9//7+/v/9/f3/
echo /f39//7+/v/+/v7/9/f8/7W2+P+fpPr/7Or+/6F7s/9jOD//OxoJ/4pCBP9aLAT/EQUB/xUHAP8X
echo CAD/GQkB/ywTAf9wPAf/LxoG/1M4Hf+8saj/vbGr/0gzJv9YMxr/jFEo/5hqRP9MJxD/cDYQ/4s1
echo A/+XURX/2ZVE/5BKFf+LdKH/QD+r/w8Qcf9XQIL/dmec/09QxP8AAHP/Qju1/3BOhv+ZhNj/QCqi
echo /2RPov8rFCX/Ggkn/xMHbv9CPsz/QkPs/xkXr/8WEpL/NDTR/yQegf8pGV3/OCN0/xsIDf9ANDf/
echo dW+A/xYWiP+AgOT//f39//39/f/+/v7//f39//7+/v/9/f3//f39///+/v/u7vv/l5r4/5aX+v/C
echo uNH/Xz9K/103JP9SJgX/iEED/1MnA/8UBgH/DwUB/1AvEv+JSw3/ejkD/2U/IP9eT0b/xb65/2xd
echo Vf8VDg3/GA8K/4VwYf+ynpH/UTYo/5VYMf+LNwP/iEgW/656RP+LTRn/wZ2Z/6qFw/98U53/eFVq
echo /3Bhl/9VVMP/AABn/z04ov96VGf/zKCx/4ZOev+adIX/KBMX/xoJGP8UByf/DARU/yQjof9AQez/
echo YGHs/zg2tv8SCUD/HAsb/x8MGv8vICz/e3OA/zMxe/9IScf/6Oj7/////f/9/f3//v7+//39/f/9
echo /f3//f39//39/f/9/f3//v79/8TE+P9aWfT/l5bw/5ySn/9SNS7/aUIo/1IoCv90NQL/YCoC/0Aj
echo D/9jOxz/OxgD/yYPAf9+aVv/zMbC/3FoY/8gGBX/CwcG/z4vJP/At6//k4Z9/2pJMf+3Wxv/kzoA
echo /3AtAf9TIwT/SyQI/8GWaf/MjHD/rmZN/41hSf+kiZb/qJDN/1Y4kf+Gapz/fVNC/7WEaP9qOij/
echo kmxf/yUREv8aCRX/FAcR/xIJOP8oJqL/WFnk/1xd7P80Man/Ewcm/xgHDf8iFRr/eXF9/05Mgv80
echo Nqn/y8v0/////v/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//7+/f/4+f3/o6L3/0NC
echo 4v+fndr/g3qB/0gwJP9iQSr/QSQQ/0QgBf9oQiX/VUM5/1FGQv8MBgT/ZmBe/+3p5/+Lf3r/JBwa
echo /xkTEP9ZTEP/s6qj/0k4Lv92SCb/t1IG/5Q9Af9vLAH/USAA/0cfBf+zglD/rHA6/41QHP+FWjP/
echo sY5x/8uZif+ISD//rH1m/3tOKv+tfFD/ZjgZ/5BoUf8jEQ3/FQcN/xsRPv86N7D/OTnQ/yEdkf8r
echo J5P/SkjU/x4UTP8bDyL/cGh3/2BdiP8lJpz/rq/r//7+/v/+/v7//f39//39/f/9/f3//f39//39
echo /f/9/f3//f39//39/f/9/f3//v/+//Hx/P+NjO//QEDP/56czv97dXr/NCMc/z8pGv9AKRr/Tzot
echo /5KFfv/BvLn/d2xi/zoqH/9ZUk//T0RA/zQqJf91amP/uLGs/56Ujf9SRD3/jlYu/6dIA/+FNgH/
echo aCoB/08gAP9GHwX/rXtJ/6NsOv+HTRn/g1Yu/6R/WP+wgVX/ajQL/6R1Sv+HXDn/oHhX/2M7If+F
echo YVL/MB4h/xcLLf88ObT/MS++/xgSYv8YEET/GxRm/zgzvv8lH1T/Ylts/1xZhP8YF5L/lZbk//v7
echo /f/+/v3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f////3/7e37
echo /4eH6/8/P8T/lZLF/4B7gf8kGhn/JxkQ/2JSSv/c1dL/4d3b/4R4cf9GOjL/GxQP/xkUEv8vKSb/
echo komD/+ro5//KwLr/blpO/3tDHP+TPQD/dTEB/10mAf9UIwL/Xi8P/6R5Uf+SZkH/ekoi/39VMP+j
echo fVb/p3pN/2AxCP+hcUT/STAd/0YzKf8/KR7/OCUi/xsNGP8vKIf/Liq8/xkPTv8YDTX/HRNH/yAY
echo ef8tJnz/eXKP/1dTi/8UE5T/iYnf//n5/P/+/v3//f39//39/f/9/v7//f39//39/f/9/f3//f39
echo //39/f/9/f3//f39//7+/v/9/f3//f39/////v/u7vv/j5Dp/z4+wP+Bf7//kY2Z/ywoLP9pYFz/
echo 8O3r/72xq/9XSkT/GRQU/xIODf8hGRX/OjAq/1VNSP9lXlr/S0RB/y8hGP9eNx7/bi8E/2QqA/97
echo Pgj/XSsF/0ceA/9IKhb/TjIe/0MoFP8/Khz/oX9d/513Vf9hNRL/nG5F/0IsHv8WBQD/GAcC/xgH
echo C/8cD0P/KCS4/x4VY/8aDzv/HxJL/x0RWv9HQHH/kYyp/2tmyf8fHrb/kZHe//n5/f/+/v7//f39
echo //39/f/9/f3//f39//39/f/+/v7//v7+//39/f/9/f3//f39//3+/v/9/v7//f39//7+/v/+/v7/
echo ///+//Pz/P+hou3/QULF/2NiuP+gnK//Y15h/2ljYv9rXlf/LSUi/w4LC/8NCwv/JyAc/2dZUP+0
echo raj/mJGN/2hgXP9ZQzH/ckYh/1QiAf9MHwH/YC0F/0wgAf8/GgH/MxQA/zASAf8jDQD/KRUI/11J
echo O/9sVkj/Ujko/1pENv8vHRP/GwkC/xwJB/8bCBP/KhyF/yogpv8dD0j/IhFQ/y0fVP93cJb/mpaz
echo /zo5n/8oJ7b/q6vm//z8/f/+/v7//v7+//39/f/9/f3//f39//39/f/9/f3//f39//7+/v/+/v7/
echo /v7+//39/f/9/f3//f39//39/f/+/v7//f39//39/f/+/v7/+vr9/7298/9XV8//Q0Ow/4+Ntv+F
echo gIj/OzY5/xANDv8KCAj/FRIQ/0M2MP+fkYj/5eDd/2pbU/8hGRX/WTwe/1ktC/9EHAD/Rh4C/2g2
echo CP9GHwL/NhYB/zMVAv9PKAn/LRQD/x4MAP8bCQD/HQsD/xoLA/8XCAH/GgkB/xwKBP8eCxj/GwkU
echo /yISXf8oFnX/KRZM/1NGb/+ZkrH/fHqt/x4emf9GRr3/y8vt/////v/+/v7//v7+//7+/v/9/f3/
echo /f39//7+/v/+/v7//f39//39/f/9/f3//v7+//7+/v/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//7+/v/+/v7/39/4/4KC3f84ObP/Wlmq/5OPqv9zb3b/Lywy/xkVFf9LPjf/ycC6/8C3
echo sf9AMiz/Kx0S/2U9GP9JHwL/USUD/0wjBf9RKQf/SSUG/08nB/88HQb/PR8H/zMYBv85HAb/Iw4C
echo /xoJAf8YCAH/FwcA/xgIAf8aCAH/GggE/xgGCv8nF0L/UUFl/31ym/96dJ7/NjWX/x4erP+Dgtr/
echo 6+v5/////v/+/v7//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+
echo /v7//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//f39/////v/39/z/vb7t/15f
echo yv8wMar/Xlyo/5GMqP+AfIL/VE9Q/2BcWv9NRED/HxYS/zggD/9LJAf/PhoB/0shA/83FwH/LBIA
echo /ysSAv9IJAf/KBEB/xwLAP8cCwH/NRoG/yAMAv8YCAH/GwgA/x4JAP8gCQD/JxEE/zwpHf9jU0//
echo hHmI/3Zvmv86OJL/Fxei/1ZWzv/Hx/L//Pz9//7+/v/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3//f39//7+/v/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/9/f3//f39//39/f/9/f3//v7+/////v/u7vn/q6vo/09QyP8nJ63/TUur/4iGtv+gnKz/hIGD
echo /1RQT/9BLiT/UCYM/1UjAv9XIwD/VCIA/00iAf9JIgL/RyID/0UhAf9DHgD/QRoA/0AXAP9AFwD/
echo RBwE/04nD/9gQCj/e2RQ/5qIff+ckZ7/cmyo/zQxpP8ZGav/Tk3L/7Ky7f/19fz////+//39/f/9
echo /f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//7+/v/+/v7//f7+//39
echo /f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//v7+
echo /////v/u7vn/srLt/1xd1v8mJsD/Kyu9/11dyf+SkdL/rarL/7Gnsf+olI7/ooFv/6BzV/+pbkj/
echo uHNB/8l/Q//AeED/s3FB/6lxS/+pfFz/rYx0/7WdkP+2par/ppy9/396xP9JRsD/IB+6/ycnxP9l
echo Ztj/u7zv//T0/P////7//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/9/f3//v7+//7+/v/+/v7//f39//3+/v/9/v7//f39//39/f/9/f3//f39//7+/v/9/v7//f39
echo //39/f/9/f3//f39//7+/v/9/f3//f39//39/f/9/f3//v7+/////v/4+Pz/1tb2/5mZ6/9XWN7/
echo LCzV/yQk2P82NuT/VFXu/3N08/+Pj/T/pqPx/7ez7v/HwvD/wbvu/7Gs7/+gnvP/iYj0/2xs8f9N
echo TOj/Ly/e/yIi1f8xMdX/YWHe/6Oj6//d3vf/+/v9/////v/+/v7//v7+//7+/v/+/v7//f39//39
echo /f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//7+/v/9/v7//v7+//39/f/9/f3//f39
echo //7+/v/+/v7//f39//39/f/+/v7//f39//3+/v/+/v7//v7+//39/f/9/f3//v7+//7+/v/9/f3/
echo /f39//39/f/9/f3//v7+/////v////7/+fn9/+Dg+v+2t/X/hofx/1td8f8/QfL/NDbz/zg58/9K
echo S/X/Z2r5/1dY+P85OfX/LzH0/zI09P9CRPP/YmTv/4+Q8P+/v/P/5ub5//z7/f////7////+//7+
echo /f/9/f3//v7+//7+/v/+/v7//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//f39
echo //39/f/+/v7//f7+//39/f/+/v7/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAoAAAAMAAAAGAAAAABACAAAAAAAAAkAAAAAAAAAAAAAAAAAAAA
echo AAAA/f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/9/f3//f39//39/f/+/v7////////////+/v7/+fn7//Hx+P/s7Pf/7O32//Pz+P/6+vv////+
echo /////////////v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3/
echo /f39//39/f/9/f3//f39//39/f/9/f3//v7+//7+/v/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3//v7+//39/f/9/f3///////7+/v/u7vP/x8fZ/5iYvP9ub6r/UVKr/0FC
echo vf88Pdf/OzzJ/0NDrP9WV6H/d3en/6KivP/P0Nr/8vL0/////////////v7+//39/f/9/f3//f39
echo //7+/v/+/v7//v7+//39/f/9/f3//f39//7+/v/+/v7//f39//39/f/9/f3//f39//39/f/9/f3/
echo /f39//39/f/9/f3//f39//39/f/9/f3//v7+//39/f/9/f3//f39/////v/5+fv/zMzi/35+tv85
echo OY//EhOF/wcIkf8JCaj/EBHG/yUn4/9PUvX/ODru/xYX1v8KC7n/AwOe/wUFh/8WFnn/QkKD/4qK
echo rP/V1eH/+/v8///////+/v7//v7+//39/f/9/f3//f39//7+/v/+/v7//f39//39/f/+/v7//f39
echo //39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//v7+//39/f/+/v7/
echo +/v8/8fH6P9iYsD/Fhah/wAAmv8LCqH/JSSs/z89uP9YVcX/bWrS/4aC2f+hnuP/k5Hi/3Zy0v9f
echo W8j/R0S//zAuuP8aGbD/Bgah/wEBi/8dHYj/bGyq/87O4f/8/P3////+//7+/f/+/v7//f39//39
echo /f/9/f3//f39//39/f/+/v7//f39//39/f/9/f3//v7+//39/f/9/f3//f39//39/f/9/f3//f39
echo //39/f/9/f3//v7+/////v/i4vf/d3fa/xYXtv8DApz/Hx2R/0tGkv9pYY3/b2F3/2hSW/9dQ0T/
echo UjY3/0IqN/84Kmz/RT2X/z0nPv9PMzb/XEBF/2NMXP9mVn3/XFSb/0A7pP8aGJ7/AgKU/xsbmv9/
echo f8L/5ubx///////+/v7//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39
echo /f/9/f3//f39//39/f/9/f3//f39//39/f/+/v3//fz9/7i49P81NdL/CAik/zAth/9ZUXn/Ylhi
echo /0s9Of8zHxb/Jg8H/x0IBv8XBQz/EgUc/xQNUv8hH4n/UVHK/wsEQv8RBBf/FwYS/x8JDv8qEAn/
echo NyAX/0o6P/9dU3P/T0mQ/yIfj/8FBZf/Ozu6/7u75//8/P3//v7+//7+/v/+/v7//f39//39/f/9
echo /f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v7//v7+/////v/29f3/jo7w/xYV
echo v/8vLpb/fHeR/3JnZv8+LzH/Hw8Z/xsMH/8hFDD/JhxE/yoiW/8mIG//JiKG/0dI0f8yMsz/QkPe
echo /zo6vv8kIYT/JyJ+/zEpfP8oHU7/IhY2/x0OIv8fDxr/OCsy/1xSZv9QSob/GhmR/x8gtP+SkuP/
echo 9fX7/////v/9/f3//f39//39/f/9/f3//f39//3+/v/9/f3//f39//39/f/9/f3//f39//39/f/+
echo /v7////+//Dw+/9xceH/EhKk/2Nhmv+flZX/WEc7/yAOBv8YCAr/GgkY/xwNJv8gEzT/IxlE/yQc
echo VP8sJ4L/MzKq/yMjpv9QUeH/Hh6i/yYklP8oJZP/NjGm/yQbZf8lGk7/IhU7/x4QK/8bChv/GAcK
echo /x0NBf8+MS//YFh1/zw5kv8eHrT/eXnl/+7u/P////7//f39//39/f/9/f3//f39//39/f/9/f3/
echo /f39//39/f/9/f3//f39//39/f////7/7u76/2Vl0f8bG5H/gn6a/4h/eP8yJh3/GA8I/xkRDP8W
echo Dgn/Fw4L/xYOEP8WEBb/FxEe/xYQKP8WETv/FBFE/xIQXf85Obf/Dg1X/xIQRv8VEUr/GBNH/xcQ
echo KP8WDx3/FQ0X/xUNEf8XDgv/FQ0J/xUNCv8UDQn/IxwZ/1JOX/9SUJv/KirD/3V18f/t7fz////+
echo //39/f/9/f3//f39//39/f/9/f3//v7+//39/f/9/f3//f39//7+/v/y8vv/aWjM/yMihv+Mh5X/
echo fXNp/0E7VP8sKl7/OTdq/0FAbv9CQGL/NDNp/0FBdv9DRHn/PDyF/05Ok/9GR6H/RkaX/0JCkf8j
echo JJv/LCyd/01Nrf9eXrD/T0+d/z09kP88PYP/S0t9/0FBbv8wL2j/Ojlk/0dFYv9KSWf/OTdl/zY0
echo YP9cWXD/amix/0dF4f+EhPb/8PD8//7+/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//v79
echo //r6/P98fNf/JiWR/5CKlf9zZlz/SERv/xQUkf8BAYX/AAB+/x8ffv+Jh6D/DQ1z/z8/j/+Rj6j/
echo Y2KQ/5OSsf8mJo7/hIS1/42Nvv9zdLH/FxiU/4GBuf+Pj77/mZm9/ycoh/9SUpj/l5av/5WUqv8t
echo LXn/ammZ/5eWpP+WlKL/OTh+/wQDd/82NH3/YF52/4mHxv9iYev/lZX4//f3/P/+/v3//f39//39
echo /f/+/v7//f39//39/f/+/v7////+/6Cg5P8kJKv/jYed/3RgT/9pYnj/Hx/E/wAAwv8AAbX/AwSk
echo /2xsqf/LydL/U1OV/w8Plf+lpMr/wcDD/318wP8ZGa3/s7PS/zg5of8oKJz/Ghur/66u0v86Opr/
echo nJzF/05Oqv+Ghr7/W1qc/4eGtP9XV5n/hYS0/6uqsv+1tLr/QUCU/wAAjP8FBZz/TkyX/3Bnbf+c
echo mMz/Xlzr/6ur+P/+/v3//f39//39/f/9/f3//v7+//7+/v////7/zc3y/ysquP9wa5z/a1hK/ygS
echo A/9RREP/SUex/xUW7P8MDuj/LS7R/4mK0f9RUb//hIPC/xgYov9ERLr/nJzQ/yUluf8KC9f/c3Tx
echo /5qb4P98fdn/Jyjh/3Z38f+amt7/iYrm/xwczf9kZMf/QkKq/2Jitf9DQ6L/ZGSy/5iXvf+SksP/
echo LS6u/wcIr/8eHKX/TkZf/ykXDf9uW1f/jorR/1BP6P/Oz/v////+//39/f/9/f3//f39//7+/f/z
echo 8/z/VFTP/0hEmf9rXFT/KBID/yIOAP8mEAP/Tj08/2BSfv9hU4//V0x6/09Jcf9LSXX/UE90/0dF
echo cP8wLWH/Lyxd/yclbP8wLnP/R0J3/1JPgP9LSoP/UlCB/1lXjP9cXJL/R0aP/ygndf8wLV7/Qz5i
echo /0xKbP9UU3P/R0Rj/zEuS/8/OFX/UUdo/1JGaf9IOkj/KRYL/yAMAP8rEwT/g3R2/2hnzf9jZOj/
echo 8fH9//7+/f/+/v7//v7+/////v+mpun/Jyah/2xibP8tGhP/HgwJ/yAOD/8lEhj/JhMf/yIPIP8e
echo DR3/HAoF/0c7Mv+spqX/nJeV/6Cbm/97dXT/PjIr/5+ZnP9yb3T/VlFR/3ZwcP+XkpP/PTAq/4eA
echo f/+alpn/ioeL/56amv9qZWP/Nisk/5SQj/+YlpX/n5ya/4F9ff8fEw3/GwwS/xwMHP8hECD/JBEc
echo /x8NEf8dCwr/NSEa/5CIn/9CQ8X/paXw/////v/+/v7////+/+7u+v9DQsP/VU+H/0o6Nv8eETL/
echo HhRN/yIZav81LIX/PjeS/x8aj/8WEof/Fwom/1NHPv/n5eT/ZF1a/zAdEf81HhD/LxQD/5mIff/p
echo 6Oj/paSk/+Ph4v+Mf3j/MxoL/7Suqv/Bv7//h4WH/8nHyP+YkpD/Lx8V/4N/fv+fnp7/v7+//7Kv
echo rv8pHBn/GhNk/xgUjv8wKpT/OjCL/yQbcP8gFlD/HhEx/19OTv9+e7X/S0zK/+rq+f////7////+
echo /6ys6v8qKKj/al9o/yoUBv8iDQH/JA8I/yUTEP8lFRr/IhMb/x4PEv8eDQv/HAkA/1JFPP/q6Oj/
echo XVNP/yYMAP80FQD/NhUA/08vGf/Nxb//1tbW/8bCwf9DKRn/NxoG/7KrqP/My8z/l5aY/93d3f+P
echo iIX/SDEf/+Hc2P/Dw8P/o6Oj/3Fubf8cDAT/Iw8J/yQQD/8nEBb/KhEW/ysRDP8tEwX/KBEC/y8Y
echo CP+OhIz/RUWz/6Wl5f////7/+fn9/1tbz/9PS5f/RTgy/yERD/9MPln/X1aO/0I+lv8xL5b/JSOF
echo /x4bdf8bFmD/FhA//ywlPf9tZm//Pi4n/zATAP86GAD/LRMC/yISBv9LQjz/eHZ1/0Y/PP8dDQP/
echo JhED/1tNRf94bGb/gnRs/4BwZ/9LNin/NRgE/2NPQf93b2v/dHBv/1ZRUP8bDgb/Iw4A/yUPAP8l
echo DwD/MBQB/1ovCf9WLAj/PB0F/yoQAP9eTUL/e3mw/1hZyf/09fz/1NT0/zIyuf9lX4H/KyAx/y0n
echo l/8xM+T/Rkj6/zc24P8kIaH/HBp4/xkXXf8aGE7/GxdE/x0SNP8kEST/KRIZ/zAUCf8sEwX/Sj9j
echo /z49p/8mJYn/HBtn/zMwWf8tKi7/EAkR/wwDCP8RAwD/IQoA/zQTAP88FwD/LREA/yARCf86Mi//
echo eHRz/5GOjf8jFxH/Jg4A/yoRAf8rEQH/OxoC/4BHE/9iLQX/RCAF/0YkCP80Hg//lY6a/zw8tv/K
echo yvL/mprl/z08sf9gW2v/OjWc/wkJ8/8QEvX/TEWi/z0qOf8iFA//LSp6/xYVlv8cG5f/NTSI/ywb
echo Ff85FwD/QBsC/y8TAf88ME//OjnZ/wYH6P8BArr/IyOE/0lJhP82NYT/ICCM/xUWgv8PD1X/EAod
echo /yENAv8+GgH/MRUE/394df/X1NP/+Pf3/7+9vP8kFxH/KRAA/zcYAv9DHwP/TSUF/35JGP9lMAj/
echo SyQF/0UkCP8lDgD/gXVv/1NStP+MjeD/YmLV/11bsv9iXGj/TU3f/wIE//8WEZ7/JhER/yQNAP8j
echo Ewn/KyiU/wAAw/8AANH/JSbB/zEhHP8/GgD/NxcA/zQmNv8vLrP/BQXC/wAAqP88PLH/X17O/yIi
echo vP8DA6P/AgOe/wkKy/81N9b/NDWz/xsXSP8lDwL/LxYG/5uVkv/a1dT/5eDg/7GtrP8eFBD/IwwA
echo /zcXAP9PJwb/YTQK/1ksCf9hNw//TyoK/0AhB/9OKQf/alRC/3p3sv9XV8v/Pj7K/3Ryr/9VSk7/
echo e3vk/x0g7v8WCD//KhAA/yoRAP8mFQr/LyyW/wAAvf8AAL3/IiKu/yodG/8qDwD/LiAp/yknp/8G
echo Brv/AACh/x0cfP9NTbD/Ozze/xQVtP8AAHb/AQF0/wAApv8yNOr/kZL7/0FBuP8hGSD/IRAF/5CI
echo hf+1rKn/vraz/6GbmP9IQkT/OTA0/yUVD/8yFAH/SyIC/0AaAP9mNQ3/UycH/zgWAP9VLAn/TzQh
echo /4yJqf86Or7/Li7G/3x5pf82JSX/jonC/z5B3f8dDSj/MRMA/zATAP8pFgr/MzCb/wEBxf8AAMH/
echo HRyr/yIeLv8gGSr/KCWm/wQE3v8AAMD/Bwee/zk2df8VFKf/Bgez/wEBfP8BAXH/AQFt/wEBeP8B
echo Aaf/NDXj/0FD6f9EQmn/FQwG/42Gg/+lmpb/oJaS/4yFgv9cWF//qqes/7Cutf9qYWT/OSUe/zkZ
echo A/9oOBD/e0EU/2w6D/9fMQz/OyEP/42Hmf8tLbr/KyzH/3Vwkv8kEAr/aVVs/09N4P8aDUb/NhYA
echo /zYWAP8sGAr/OTef/wICzv8BAdP/CwvW/yUlvv88P8r/KSvy/wcH8v8AAdr/FBOZ/0pIiP8FBbP/
echo AACw/wEBoP8BAZf/AQGJ/wEBev8BAXj/AQGT/woKzP9DQYj/GBAK/52Xlf+6sa7/mY2J/4B4dv8e
echo Gjz/Lito/29ukP+ppKn/jISJ/09DQP8wGg3/WioH/3U+Dv9KIAP/NRoH/4R9iP8oKLj/MzXE/21l
echo f/8iDgL/PB0W/3tgmf80LZX/LxQL/zsXAP8uGQn/PTul/wME7f8BAvT/BQb3/xsd/P9FSf7/WV3+
echo /ygq/f8FBfH/CQqz/05OoP8QEdr/CQno/wAB2f8BAcP/AQGo/wEBkP8BAX3/AQFt/wQEgv85NXH/
echo HBEJ/6ikof/q5uT/ubCu/4J6d/8jFxL/JhUo/yMce/8kI4z/W1Z2/4qBfv+LgHv/bkw2/1UmBf9E
echo HgT/MRgG/3Zuff8qKrj/OjvE/3Fpfv8kDwH/KxEA/2I0GP+KY3f/NCRN/ysQAv8tGAj/R0Wv/w8P
echo /v8AAfv/GRnS/0lFjP9hWJD/dmuV/2Nalf9IRcL/FBTI/0lIlv8yM+f/TE76/woK9/8AAeX/AQLD
echo /wEBpP8BAor/GBWU/xwbj/9JQl7/IhAE/6umo//29PP/5N/e/56Yl/8pGBD/NBQA/zUZEv81KH3/
echo JiW+/z05if+moKj/3tfT/35nWv8uEwT/Iw8D/3Bpg/8oKLz/Oz3H/4N9jv8pEgT/KxIA/zoYAP9s
echo Ng3/a0I8/zMeKf8lFQz/XVux/z0++/8gIvj/MDDA/zAgGP89GgD/TCEA/0cfAP8/KyX/MS+y/yws
echo lf9PUMn/s7T7/1pb+f8AAfb/AQLY/wAAsv8cHKT/Yl/Q/0ZDof87KiP/LBMD/62opf/8/Pv/7+vq
echo /6iko/8oGA//OBYA/zgWAP8yFg//VEWK/y4t3f8nIqH/sqy7/+He3P9VSUX/GwsE/3t2kv8mJ8P/
echo Oz3M/5OOo/8wGQj/TSkK/08oCv9NJAX/VCcG/1ApGP8zGxv/Sz1H/0xCWf9AOVb/ODFE/yASCv8j
echo DgD/KhEA/ygPAP8eEBH/Ghig/wYGvv9RUZf/nZ/p/7Cw+/8LDPn/AAHi/wAAuv9ZWs3/f37R/z87
echo Vf8aDAT/HA4H/6ypp///////9fPy/6unpf8cFBH/HQwD/yAOA/8iDQH/LhQQ/04/hf8gH+3/KiWm
echo /7CstP+jnJv/KB4c/4F9nv8oKMX/QkPT/5WStP89JRL/SSQG/1cxEv9XMhL/PRsD/zwaA/8zFgX/
echo HwsD/ywjQv8kIGb/IR5c/yckX/8zMWv/Pj10/zU0bf8wL4z/Fxff/wAA6/8ZGaf/c3Sz/7Gy9v8r
echo LPj/AADf/wMExf9FRd3/XluI/3Zxc/+MiIr/jImI/87My///////+vn5/8XCwP+CfHv/g358/3Vv
echo bf89NDH/HwoA/zgeH/9YUMD/Cgvs/0RBmP+xq6n/TUdI/3t4pf8zM8v/WFnY/4iGvP9INif/MBQA
echo /zkcBf9DJQv/Jw8A/ykQAf8iDQL/MStS/zo62/8LDPT/AgPq/wME5/8MDvH/Ky71/1Za9P9vdPn/
echo REf8/xUW/P8WFt7/UEx+/4mIzv9KS/T/AADU/woKzf9GQ53/dnBu/7uzsP/g29r/+Pb1//39/f/+
echo /v7//Pz8//Hu7f/d19b/w7u4/7Gopf+SjIr/LiUh/xsHAP9KP2//HB38/xYVvP+wrbf/a2dp/2xq
echo qf9PT9b/hIXk/21tv/9eUEf/NRcB/0AjCf8/JQ3/MhoI/ysUBv9URlb/a2vW/1BR9P8zNPL/JCbv
echo /x8g6f8eIO3/MDLw/1JU8P96f/L/d3vu/1pa0v9YTnz/MB8X/3dseP9cXeb/AgPN/zc2s/9nYmj/
echo p5+b/8W+u//e2tn/8fDv//j4+P/5+fj/+Pj3//Hv7v/f3Nr/x8G//7avq/+xqaf/hH59/xwUD/8f
echo GnD/DA34/x0d1f+ZlaP/bGZm/1NRqf9/f+T/urvz/1RUwf90a2//Oh0H/zkcBv8iDgH/NhwJ/yoV
echo CP9HOzz/TUNO/0Y+Tf8/OEr/OTRJ/zYxR/83MUf/PDVI/0I5R/9KPkf/Uj9B/0cvI/8yFwT/KxAA
echo /0YxIP92cb3/JifL/0tJbf8vLjP/RURW/0dGWP9KSVr/TExc/05NX/9OTWP/Tk1h/01LZf9LSV7/
echo SUZa/0hEVP9HQkn/RUFD/xwZP/8DArn/BAXr/1tazf9aUU//cmtx/zo5rv+7u/P/6Oj8/1dZz/95
echo dZr/Qysc/0MjDf8sFAT/VTIV/zMYBf8iDQH/Ry0a/2NIM/9FLx//LBgJ/y4YBv85HQb/RiID/1su
echo BP93QxD/oms0/6FvQP9oPRb/bUAg/14yI/95Zn//ZWS8/zApO/8RCyj/DQlD/wMCP/8CAk//AgFD
echo /wEAT/8CAmH/CQhW/xQQfP8KBUf/BQEy/wcER/8aF0n/IB9q/w0Mwv8REvD/TUzJ/1RMVf82KSH/
echo cWyL/0ZFv//s7Pz//v7+/4mK5v9nZsH/YVFU/1AtGP9CIg7/TyoR/1ApC/9vPBL/dUQc/7CBWP+z
echo iGP/j2lL/3dPMP+VZTv/pGIl/7tkEP/Vex3/6KNP/+uya//CdjD/jlAk/2MxSP9UP2D/eHWU/w4K
echo Tv8RC1n/LCJf/zcsXv8zKmn/KSJp/xwZdP8XFob/GRmI/x0doP8ODYr/Dw+a/y4vvf9nauL/X2Hq
echo /0hF3/9MQ43/OSot/xwJAP9iVVD/SkiU/4aG3//////////+/9HS+P9VVtn/hoCn/1U2Lf83HQ//
echo ORsH/3Y9EP9KIwf/YTYP/14tB/9xPRL/dVU8/zcjFf8rFwn/WS0K/7FiG//SciH/3G8W/89ZBv+n
echo QwP/lkQI/4NIZv8qG1n/NjB9/wgIh/8WEo7/JiOb/xcVhv8sJZL/OCx1/zwxkP9IPKP/UUKk/1VT
echo 3f80Msb/JSGi/ygmpf9ISNj/OzWP/yobT/8mEjX/HAgD/zIeFP93b33/NTSp/9XV9/////7//v79
echo //r6/f+GiOz/fn7h/4Rsfv9VLzD/TiUT/3M8Ef8rEgL/US4O/0chBf9iMgr/pYNn/31dRv8wGQr/
echo VjIa/5BTH//jpkf//NyO/++ZPP+9TQf/hjQC/6pzbf9fPHX/TUOn/xYWkv8sJZT/SkSn/xkZlP8o
echo Jqf/KCKD/xQUmv8xK67/QCN0/1pLyf89OMH/Ewpr/xIKVf8hHp7/LSiq/xsJLf8lESz/JA4b/1xO
echo TP9KR4r/c3PW//39/v/+/v7//f39/////v/Y2fr/dnj1/8O86f+Wa5f/USgn/3s9C/9SKQf/IhAE
echo /y8UA/8rEgL/Y0Im/145F/87Iw3/nIp8/5Z2Y/+CRhn/zo1G/8eIQf+nVhj/ijUC/799Ov+cWTL/
echo cmGm/xgaiv87L4j/aF6q/x4elf8zLaf/WEWW/ywpo/89M6P/Ty9X/zolhf9hXen/JCGy/w4HZP8e
echo HZn/LCak/yQSTv8eChP/MyMm/2Jcdv81NKn/19f3/////v/9/f3//v7+//7+/v/8/P3/yMr6/62w
echo /f+4psv/Xjg9/1cqCv92OAP/KREC/w8EAP8pFQb/YzMG/14xCP9XQS//v7Wu/1xPSP8uGw//jWhN
echo /3BRPv9tOhv/iDgG/7N0M/+hYSn/nYKk/049nP9dRX3/cmap/x8gk/8rJpX/jWyV/5Frsv93Vo//
echo KhUh/xQGL/8fGYP/MjLO/zMyy/84N8T/HBNY/ysYSf8mFCX/YFdi/zUzjf+Xl+T////+//39/f/9
echo /f3//f39//39/f/+/v3/8fH8/4mJ9/+Ojev/gnF6/1s4Jf9hMg7/aTAC/zwcBv9XNBj/TiME/1Q3
echo Iv+topr/dm1o/xcRDv8uIx3/saae/3diVP+hVyP/jjkB/2wzDP9fMxL/xpl4/7Vzbf+UZVf/nYWi
echo /2ZPpP9kTI3/k2ld/5NgUv+FXVT/KRUY/xcHE/8RCDX/Li2t/1xd7P8/Pbf/FAgn/xoKDf9aUFr/
echo TEqH/21uyf/09P3//v79//39/f/9/f3//f39//39/f/9/f3////9/9ra+/9lZOr/iojM/21fX/9R
echo NSP/RCYR/1UxF/9iTUD/VU1J/zMrJv+5s6//bWJe/yMcGf9fVE3/j4V9/1Y7KP+rUQ//jDkA/10l
echo AP9KIQb/sX9N/5RWIv+LWzH/uJN2/59mV/+baVL/lGZA/4ZXM/9/V0D/KBUU/xoOL/80MaT/Lius
echo /yMegf8+O7z/HxVH/01EU/9WU4j/VFW4/+Tk+f////7//f39//39/f/9/f3//f39//39/f/9/f3/
echo /f39/////f/Kyvf/XV3Z/4SCvP9iWVr/LR0U/0QwJf+lmpT/yMK//2NVSv8yKSP/Lick/1tRS//R
echo zMj/qqCa/3RROP+cRgj/eTEA/1gkAP9UKQr/qntN/4hTJv+HWC7/qoNa/4BPI/+PXjP/dFM5/2RG
echo M/9bPzT/Jxcl/y8plP8oI5T/Fw9H/xsSVP8qI5H/VE11/01Jgv9CQq//1dX0/////v/9/f3//f39
echo //39/f/9/f3//f39//39/f/9/f3//f7+//39/f/+/v7/ysr1/2Bg0f94drj/ZWFq/0A4Nf/Qysf/
echo tKmj/z0zL/8VEA//IBkV/01EPv+CfXr/YllV/00yH/9zNAj/ay4D/2gxBf9QJAb/XT0m/1U1Hf9Q
echo NSD/o4Bf/3tQLf+KXjf/OyYY/xwLBP8bCgr/HxRX/yginv8aD0X/Gw9D/y8mZv9uaJb/X1q4/0hH
echo uv/S0/P////+//39/f/9/f3//f39//39/f/+/v7//f39//39/f/9/f3//f7+//79/v/+/v7////+
echo /9bX9/9ra9b/ZWS6/4B9kf9xa2v/UUZC/xcSEP8OCwv/Ny0o/5yRiv+Xj4v/T0U//2RCJf9WJwb/
echo USMC/1kpBP8+GQH/MxQB/y0SAf8mEgb/Uj0w/044Kv9IMyX/KBYN/xsJBv8cCRX/KBuH/yETbP8l
echo FEr/VEl3/4F9pP9FQ6X/YWDL/9/f9f////7//v7+//39/f/9/f3//f39//39/f/9/f3//v7+//39
echo /f/9/f3//f39//39/f/9/f3//f39/////v/p6vv/jY3f/1RUuv91cqL/ZGBp/yckJv8VERD/XU9H
echo /9XNyP9vYlz/MiIU/100Ev9IHwH/UCYF/1csB/8/HAP/Ph0F/0EgB/8pEgP/HQoA/xgIAf8WBgD/
echo GQgB/xsJCP8ZBxD/JRRP/0Y1b/9sYoj/Z2Sl/zs6rP+Li9b/8fH5/////v/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/v////7/+vr9/8LD
echo 7v9mZ8f/UlKu/3Jum/9oZG7/YFpX/312cf8wJSH/OyAM/0cgBP9KIQL/OxoC/zAVAv9DIQb/KxMC
echo /x8NAf8yGAX/IQwC/xkHAP8cBwD/IQwB/zEdEP9PPzv/bGB6/11XlP83NaL/WlrH/8fI8P/9/f7/
echo /v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3//v79/////v/w8fr/rK3m/1pbx/9IR7X/amev/4F+nv9xbnX/ZVFG/2Y+
echo I/9kMhD/YC0I/18tBv9jMQf/Xi4F/1coBf9UJwn/Vi4S/2M/Jf91WUX/hnNv/4J2k/9dV6f/OTew
echo /1VVxv+xser/9fX9/////v/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//7+/v/+/v7/
echo /f7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/v3////+//Hx+/+6
echo u+//cnLb/0pK0v9PT9P/amnW/4R/0P+YjL//qJOt/7yboP/QqZ//yqSd/7mZo/+qlLD/m42//4N7
echo yv9iXs3/R0bN/0hI0P94ed3/wsLw//X1/f////7//v7+//39/f/9/f3//f39//39/f/9/f3//f39
echo //39/f/9/f3//v7+//7+/v/9/f3//f39//7+/v/+/v7//f39//7+/v/9/v7//f7+//39/f/9/f3/
echo /v7+//7+/v/9/f3//f39//7+/v////7//f3+/+Xl+v+1tvP/gIHt/1dY7/9ERvX/R0n5/1lb+v93
echo e/3/a238/01P+v9BRPj/REbz/1td7f+HiOv/vL3y/+rq+v/+/v7////+//7+/v/+/v7//v7+//39
echo /f/9/f3//f39//39/f/9/f3//f39//7+/v/9/f3//v7+//3+/v/9/f3/AAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKAAAACAAAABAAAAAAQAgAAAAAAAAEAAAAAAAAAAA
echo AAAAAAAAAAAAAP7+/v/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//7+/f///////v7+
echo //Hx9P/W1uT/vb3e/62t5/+ur+L/wMDb/9vb5f/09PX////+///////+/v7//f39//39/f/9/f3/
echo /f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f//
echo //7/9/f6/8fH4v99fbn/Q0Sg/ygppf8lJsP/QELm/zQ12/8gIbb/Jyid/0hImf+EhLL/zs7d//n5
echo +v///////v7+//7+/v/9/f3//f39//39/f/+/v7//f39//39/f/9/f3//f39//39/f/9/f3//f39
echo //39/f////7//Pz9/8XF7f9aWsL/HRyf/yQhmf9AOp3/Vkyf/2Zao/94cbj/b2m9/1pPnf9KP5v/
echo NS+g/x4bm/8fH5X/YWGx/8rK5P/9/f3//v7+//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9
echo /f3//f39//39/f/9/f3////+/+3t/f+BgeH/Kyqt/zQvhP9LQWX/SjpD/z0oJ/8uGRv/JBMt/ygg
echo df83MpH/IA8m/y8ZIv89Jyz/RzZK/0U8df8sKI3/Jyae/4aG0v/u7vn////+//39/f/9/f3//f39
echo //39/f/9/f3//f39//39/f/9/f3//v7+/////v/b2/n/WVnQ/0lGo/9lW2v/PS4v/yERH/8fESz/
echo JRtI/yghbf8vLaD/OjvO/zk5x/8oJpP/LCaE/ygdV/8hFDH/IhIi/zYoMv9GPWP/LiyU/19fzP/d
echo 3ff////+//39/f/9/f3//f39//39/f/9/f3//f39//39/f////7/09Py/09OuP9kYJL/ZVtW/yoe
echo Fv8ZDgz/GxAV/xsSIf8cFTD/HxpP/xsZaf8uLqb/Ghl0/x0ZZf8hHFz/HRUz/xoQI/8aDxb/FwwL
echo /x8VEv9AOkf/Q0CT/1lZ2P/X1/v////+//39/f/9/f3//f39//39/f/9/f3////+/9vb8/9UU7D/
echo bWeD/2Faav8hH2T/JCNp/0VDbf8tLGv/Tk59/0xLhf9IR5T/VFSY/0dHoP8zM5r/aWmt/1JSl/85
echo OYL/X1+E/zo5bf9LSW//XFpy/zAuZf9GQ3H/YF6v/3V18P/f3/z////9//39/f/9/f3//f39////
echo /v/s7Pn/ZGTG/21khf9uYmj/IiKt/wAArv8YGZv/k5K2/zg4k/91dLT/pqW+/0VEsf+FhsL/Rkeq
echo /0pKtf+Bgbv/fX26/11dq/97e6z/aGeh/4qJr/+nprL/MC+R/w0NkP9bWIT/gHu6/4eG8//t7fz/
echo /v79//39/f/+/v7//f3+/4eH2v9WUJD/TDco/zoqJP9BPJ//KifQ/09Nuv9lZK7/U1Kg/zg3m/9d
echo XKj/Gxux/2tryf9mZrz/SUrJ/3t8yf9WVsL/PT2o/0tKmf9SUZj/YWCX/3Vznv83NJ3/KSSN/zcq
echo Nf9POzL/d3HA/5aW8f/8/P7//f39/////v/IyPD/SEWi/0s8P/8gDQ3/JRIY/zUjNP83JkX/NSYu
echo /3lzev+BfYX/ZF5o/01FUv9saXz/WlVh/3Zxfv9XT1b/g4CP/3Z0if9gXGj/TkZL/4F+hf9/fIL/
echo OzM4/y0fMv8vIDX/JBMb/yANDf9dT1n/Y2LJ/8nJ9f////7/+vr+/3Jyzv9ORGb/KBcc/x8RM/8r
echo HlL/KyFf/xkPUv8kFR3/t7Ku/2JXUP82Hg//SS8c/8O6tP/Gxcb/k4Z+/11JPf/EwcD/p6an/6ah
echo nv9gU0v/srGx/7GwsP9HPDv/GA1D/ycbYv8uH1n/IhM4/y4cI/9vZoj/e3zV//j4/P/NzfL/TEmp
echo /0AyMP81JTL/Qzho/y4ob/8hG1r/GxNB/x4TK/9zbXb/RDEp/zMTAP8wFgX/YFRO/46Mjv86KyL/
echo Pioe/4mAev+PhX//cmJY/1U9Lf+NhYH/e3l4/zElIP8iDQD/JQ8C/zgZBf9LJQb/MhUA/1hFPv9m
echo ZLX/x8jv/42N3v9OSYj/Lyht/ycn2f9IRtX/LCWE/x8ddv8dG2n/Ix1J/ygUG/8xFAz/MxwW/zw2
echo kf8aGp3/JCJp/zMxTf8WETb/Egkc/yMOBP84FQD/MhoM/2JaVv+joKD/SUA7/yYNAP8wFAH/VCoI
echo /204C/9HIgX/PSQR/21okv+IiNr/YmHM/2Jdhv8xMdf/DgzK/y8cMP8nFg7/HhuU/wcIw/8sJ4T/
echo OBkB/zgbCf8xKXj/Dg/H/x8et/9ERLX/Gxuf/wsMo/8hI7X/KSdy/yUQDP9NOSz/zcnI/+Lf3/9O
echo RUH/JAsA/0UfA/9eMQr/YjQN/0smCP9AIAb/c2Rs/2Rkx/9SUcL/ZFxu/15e2/8bEXH/Kg8A/ysX
echo Dv8eHJ3/AADD/yIfgP8mFAf/KSBp/wwMvf8KCZT/Njae/yQlxP8CAoH/AAB9/x0eyP9fYOz/Lilc
echo /0E0K/+so6D/samm/2hiY/9bUlP/RjEm/0AdBf9bLgn/WS0K/08mBf9mUkn/WVi5/01MvP9IOj7/
echo ZFmd/ykgcv8zEwD/MRsO/yQhpf8AAND/FRS5/y4um/8eH+P/AADb/yMik/8dHKP/AACp/wEBjv8B
echo AX7/AAGB/w8QuP8wL5T/Qjs3/7Gopf+YjYn/S0ZX/2RiiP+Pi5z/ZllX/0crGf9qNgz/WCoF/1Q/
echo Mv9RT6//T06y/zsqJv9JKyz/W0WE/zIYGv80HAz/Kii3/wAB9v8TFOj/SEni/1hY5f8gIOX/IyOt
echo /y4uyv8QEOn/AAHR/wEBqP8BAYX/BAR8/yglcP9KQDr/3NjX/7mxr/9DNzT/JRIq/zApgf9VUIv/
echo ioGC/4RmUf9CHQT/RTIp/0pIq/9aWbj/RDMr/zASAP9oOiH/TzA2/y4bF/9IRrv/HyH1/y4qlP9D
echo LCb/VTQm/0YzS/8pKKb/Sku+/3p7+/8REvP/AADK/xMTpP9DQLT/OCxM/049Mv/p5+b/3trZ/0xA
echo Ov8xEAD/NRsk/zwzov9JRbP/wLrE/21fV/87Li7/S0q2/2NjyP9WRTv/SiUH/1EpCf9PJgv/Oh0V
echo /z0vOv85Mlr/LCU9/ycZGP8vHBr/JRgv/xEPt/8vL63/oqPh/0VF+v8AANf/ODjL/2hmov8+NTX/
echo XVRQ/+7u7f/n5eT/XFVS/zgrI/8tGxH/NB0n/zYuvP9HRLv/m5aZ/1RNVP9PTr//aWrS/2FSUv84
echo GQD/SCgN/y8UAf8rEwX/MSlf/x8eyP8NDcP/GBjM/zk80/9XW9z/LzH6/xgY1f9qaKP/XV7u/wAB
echo 1f80M7X/gnyF/8bAv//k4uL//fz8//n49//QzMr/squp/4R9e/8sHRT/PS9i/xgY4f98eaf/dHB+
echo /1VVxf99ftz/ZVxx/zkdBf83Hgj/LhYF/0Q1Ov9cWq//PDzE/yoqv/8mJr3/OzvA/2Rlwf9hXrP/
echo Rjlp/0AuKP9iX7j/Hx/G/1JPcP+OiYj/sKyu/8TDxv/Hx8r/xcTI/7i1uf+hm53/lI2M/1dRTf8U
echo D2P/EhLr/2xonv9pZX//cHDS/6mr7P9kYJr/RywZ/zMZBv8/Igz/MBoN/043Kf9QPC//NiQZ/z0n
echo F/9MLBP/Zj4Y/4lfNf9pQRv/VS4T/2lUcP9ST5r/Hxov/xkWQv8UEkf/EBBK/w8PU/8YFl//GBRU
echo /xURQv8jIEz/JCJx/xISzP8+O7b/TkRG/1dTjP+lpeb/4OD5/3Bwzv9iTlX/QiMQ/00oDf9gMg3/
echo eUkh/5lsRf9zUTb/Z0Ik/5JRFv/Ibhj/4Y49/8BwK/+HRin/Vjli/0I/eP8OCmX/Jh9v/ywkbf8s
echo JHT/JyGH/y4rof8gH6X/Ghqi/0xNzv9MSsb/OzCF/ywbHP9NPz//XVyw/+Hi+f/+/v7/oaLw/3xz
echo tP9YODn/WS0R/0wmCP9KJgj/XjEM/4JiSP88JBP/aTwZ/8yFN//vpk7/wlgM/5ZJIf9tSHL/MSqR
echo /x8bk/8zMKD/IB2V/yokjf8vJ57/Tzuf/0dByv8aE3j/JSKa/ykgfv8hDin/Lhoc/1RNdf+Rkdn/
echo /////////v/l5vv/oqP2/6aMs/9gMib/YC8F/yYRA/8sFAX/ZD4b/1A0G/+XhHj/dk0s/7SAR/+Y
echo VCD/mUwV/61uQv9fT5n/OC6K/1FLpP8nI5f/X0yl/0g4nP87IlT/QDev/yUiqf8hHpj/Jx5+/yMQ
echo Kf9GOkj/WFaq/+Pj+P////7//f39/////f/P0Pz/k4/l/3BWWf9jMw3/SCAD/z8iDv9SKQn/g3Bh
echo /3FoZP8tIx3/jHpu/4JMKf+LPwr/fksg/6t+fP+KXmz/fWqf/1E9iv+WbHT/glhh/ygVHP8VC0L/
echo ODjE/0JBw/8aDTT/PjA+/1FPjP+1tub////+//39/f/9/f3//v79//n5/f+goPL/d3O2/11JQv9E
echo JhD/bFZH/2ZcV/9zamX/TkVB/21kXv+Fd27/kEoX/3wyAP9WKQr/o249/5FdL/+pfmP/kV5G/41j
echo QP9yTDX/Khoo/yokhf8lIYX/LimW/zgvWf9NSYL/mpvX//z8/v/+/v3//f39//39/f/9/f3//v79
echo //T0/P+amub/bWuq/0pCRv+ZkIv/mpCL/yUdGf8uJyP/jYaC/3VnXv9zOBD/ay4C/1gqCf9sRyn/
echo ZUIl/5NtSv99Uiz/SDAf/ywZFf8mHGb/IRly/yAVSv9KQ4X/VFCk/46O0f/39/3//v79//39/f/9
echo /f3//f39//39/f/9/f3////+//b2/f+oqej/bWy3/3Vxhv9HQD7/EAwL/2FXUf+Ui4b/Tjws/1cs
echo DP9XKAT/Rx8C/zcYA/8sFgf/QSwf/zolGP8hDwj/GQcT/yUXbv83KWD/XFWL/11br/+mpeH/+fn9
echo //7+/v/9/f3//f39//39/f/+/v7//f39//39/f/9/f3//v79//z8/v/Ly/D/fHzI/1xalf9LR1r/
echo eXFu/2RaU/8/Igv/Sh8B/0EcAf8+HAL/MRYB/ywSAf8eCQD/GwgA/ygUCP88Kiv/T0Nx/1JNnP9x
echo ccb/zMzu//7+/v/+/v3//f39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/9/f3//f39////
echo /v/x8vv/tbbn/3Z2y/9jYrP/Y2GV/2xabf92U0v/ek83/4VVM/9/UTH/c0w5/29RTP9vWWn/aV2N
echo /19arf9wb8j/tbXn//P0/P////7//f39//39/f/9/f3//f39//39/f/+/v7//f7+//39/f/9/f3/
echo /f7+//39/f/9/f3//f39//7+/v//////8/P8/8bG8v+Rkur/b3Dp/2Vl6v90buX/lIvj/4yC4/9v
echo aub/ZmTo/3Bw5f+TlOn/ysrz//X1/f///////v7+//39/f/9/f3//f39//39/f/9/f3//f7+//3+
echo /v8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAAAAAAAAAAAAAAAAACgAAAAQAAAAIAAAAAEAIAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAD9
echo /f3//f39//39/f////7/8/P7/7294P+EhMf/c3PZ/3Bw0v+FhMP/wMDd//X1+f///////f39//39
echo /f/9/f3//f39//39/f/+/v//0NDy/29tt/88NXj/OS1k/0U8jv9BOI7/NShm/zsze/9ubLD/0dHt
echo //7+/v/9/f3//f39//39/f/9/f7/vLzk/2Fdl/81Kzz/JBkp/yYeS/8sKpL/KieL/ygfVf8lGS3/
echo KiE6/09Nkv+/v+///f7+//39/f//////xsXn/2dgjf8wLYj/OzmD/01Mh/9ZWZ3/Tk6o/1VVrP9W
echo Vpz/VVSH/2Nig/83NYD/aWay/9HQ9/////7/4uL2/2Zfkf83Ji7/LyV1/1lUiv9gXIf/WVWN/2lm
echo nf9vbKH/ZmSb/2RiiP9pZoP/MCdl/zcoPf95c67/5OT6/5eVy/87Lk//LSJX/yAWSf9RR1H/Tjot
echo /2RUUP96cnD/cWVd/4V7c/98cWr/Z2Bf/yQSIv80Gh//SjhE/6Gg0/9lYqv/Lyqk/y8la/8aF4P/
echo Kxw8/zEcMf8mIpf/KymA/x0aav8yIDH/cWJa/394df8yFwP/WCsG/0wrEv9vaJj/VlCP/0A1g/8r
echo Fhz/ExCr/yIdiv8bGKz/HByr/wwMo/8KC5v/KiiP/310c/+FfoH/WU1Z/1o8Kf9ZLgv/WEps/0g9
echo Zf9MLjD/PyUr/yQhtv8xK5z/Oy+J/zEwtv8nKN//CAis/yUgc/+UjIv/i4F//zIhOv9bUo3/c15Z
echo /0c8Zf9dUnr/RyUJ/z0hFP8yK3r/Ix6B/zgxhP8zM8D/WFjV/yYmyf96dIz/zMnF/8XBvv9nWlH/
echo Nypm/11Zrv9iX5L/d3Kk/z4lFP87JBj/TT9s/zYrdP9cR3T/aE1e/1ZCZv87OIT/XVlx/3JxlP9v
echo bZX/X1t6/y8rgv8/Opf/dnSo/7Oz5P9iTF7/UikM/2Y+G/9jQiP/m14h/8d1KP97SEb/Lyl//yIe
echo fv8nIIT/Lyec/yYkm/8wJnn/QTRO/6mo0//x8v//qaDU/2I8MP8/Hwb/Y0cx/3NdS/+VYDX/kFAq
echo /3NWfP9ZSJL/ZEh7/zUlaf8rKKP/Kh5Q/3NumP/s7fr////+/97e+f98c53/ZFJO/2BVTv9dV1P/
echo fFY8/2syCf99UzH/hV5G/1o7Lf8oG1f/MSuA/2Rfmv/a2u3///////39/f/+/v7/3t/1/5STvf9O
echo SmH/Zl1e/1Y2Hv9NJAP/PB4H/zghEv8tHCT/Qzh6/4SBuf/e3vP////+//39/f/9/f3//f39////
echo /v/z8/v/vLzi/4SCvP9rXJH/eV58/3NafP9mWI3/gHuz/7u64f/z8/v////+//39/f/9/f3/AAAA
echo AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
echo AAAAAA==
echo -----END CERTIFICATE-----
) > "%B64_FILE%"
certutil -f -decode "%B64_FILE%" "%ICON_FILE%" >nul 2>&1
del /f /q "%B64_FILE%" >nul 2>&1

echo [2/4] Detecting compatible browser (Chrome / Edge / Supermium / Firefox)...
set "BROWSER="
set "APP_FLAG=--app="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Supermium\chrome.exe" set "BROWSER=%ProgramFiles%\Supermium\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Supermium\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Supermium\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Supermium\chrome.exe" set "BROWSER=%LOCALAPPDATA%\Supermium\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe" set "BROWSER=%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\BraveSoftware\Brave-Browser\Application\brave.exe" set "BROWSER=%ProgramFiles(x86)%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not defined BROWSER if exist "%ProgramFiles%\Mozilla Firefox\firefox.exe" (set "BROWSER=%ProgramFiles%\Mozilla Firefox\firefox.exe" & set "APP_FLAG=-new-window ")
if not defined BROWSER if exist "%ProgramFiles(x86)%\Mozilla Firefox\firefox.exe" (set "BROWSER=%ProgramFiles(x86)%\Mozilla Firefox\firefox.exe" & set "APP_FLAG=-new-window ")

if not defined BROWSER (
  echo.
  echo ERROR: Chrome, Edge, Supermium, or Firefox was not found.
  echo Please install Google Chrome 109 or Firefox 115 ESR for Windows 7.
  echo.
  pause
  exit /b 1
)
echo Found browser: %BROWSER%

echo [3/4] Creating Desktop and Start Menu shortcuts with RT Lab icon...
set "FULL_ARGS=%APP_FLAG%%APP_URL%"
(
  echo Set sh = CreateObject("WScript.Shell"^)
  echo Set args = WScript.Arguments
  echo b = args(0^)
  echo a = args(1^)
  echo ico = args(2^)
  echo nm = args(3^)
  echo For Each folder In Array(sh.SpecialFolders("Desktop"^), sh.SpecialFolders("Programs"^)^)
  echo   Set lnk = sh.CreateShortcut(folder ^& "\" ^& nm ^& ".lnk"^)
  echo   lnk.TargetPath = b
  echo   lnk.Arguments = a
  echo   lnk.Description = nm ^& " - Online and Offline Lab App"
  echo   lnk.IconLocation = ico ^& ",0"
  echo   lnk.WindowStyle = 1
  echo   lnk.Save
  echo Next
) > "%VBS_FILE%"
cscript //nologo "%VBS_FILE%" "%BROWSER%" "%FULL_ARGS%" "%ICON_FILE%" "%APP_NAME%"
del /f /q "%VBS_FILE%" >nul 2>&1

echo [4/4] Refreshing Windows icon cache and launching app...
if exist "%SystemRoot%\System32\ie4uinit.exe" (
  ie4uinit.exe -ClearIconCache >nul 2>&1
  ie4uinit.exe -show >nul 2>&1
)
start "" "%BROWSER%" %APP_FLAG%"%APP_URL%"
echo.
echo SUCCESS! Shortcut created on Desktop and Start Menu.
echo Wait a few seconds after opening online once so Offline mode caches automatically.
echo.
timeout /t 4 >nul 2>&1
endlocal
exit /b 0
