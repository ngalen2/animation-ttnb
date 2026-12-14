n=$(ls st_*.jpg | wc -l); in=(); fc=""; lab=""
i=0; for f in st_*.jpg; do in+=(-i "$f"); fc+="[$i]scale=360:640[s$i];"; i=$((i+1)); done
layout=""; for ((k=0;k<n;k++)); do lab+="[s$k]"; layout+="$((k%4*360))_$((k/4*640))|"; done
ffmpeg -v error -y "${in[@]}" -filter_complex "${fc}${lab}xstack=inputs=$n:layout=${layout%|}:fill=black" sheet.jpg
