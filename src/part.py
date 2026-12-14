exec(open('render.py').read().replace("a,z=int(sys.argv[2]),int(sys.argv[3])","R=list(range(0,46))+list(range(189,252))+list(range(436,486))").replace("for f in range(a,z):","for f in R:"))
