import random
pattern = ''
for i in range(user_input):
    pattern += str(random.randint(0, 9)) + ' '
print(pattern)