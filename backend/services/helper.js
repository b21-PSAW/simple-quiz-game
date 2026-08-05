const shuffle = (array) => {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = newArray[i]
    newArray[i] = newArray[j]
    newArray[j] = temp
  }
  return newArray
}

const isAvailable = (question) => {
  if (!Array.isArray(question.options)) {
    return false
  }

  const options = question.options.map((option) => String(option))
  const correctAnswer = String(question.correctAnswer)
  const hasFourOptions = options.length === 4
  const hasNoEmptyOptions = options.every((option) => option !== '')
  const hasUniqueOptions = new Set(options).size === options.length
  const correctAnswerIsOption = options.includes(correctAnswer)

  return hasFourOptions && hasNoEmptyOptions && hasUniqueOptions && correctAnswerIsOption
}

module.exports = {
  shuffle,
  isAvailable
}
