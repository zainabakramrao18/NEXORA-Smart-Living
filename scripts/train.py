"""Reproduce browser model assets from UCI source archives."""
import argparse
from pathlib import Path
from zipfile import ZipFile
from urllib.request import urlretrieve
import json
import numpy as np
import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score, confusion_matrix, accuracy_score, precision_recall_fscore_support

ROOT = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser()
args.add_argument('--cache', default='/tmp/nexora-datasets')
cache = Path(args.parse_args().cache)
cache.mkdir(parents=True, exist_ok=True)
sources = {'energy': '374/appliances+energy+prediction', 'occupancy': '357/occupancy+detection', 'power': '235/individual+household+electric+power+consumption'}
for name, url in sources.items():
    local = cache / (name + '.zip')
    if not local.exists():
        urlretrieve('https://archive.ics.uci.edu/static/public/' + url + '.zip', local)
out = ROOT / 'public' / 'data'
out.mkdir(parents=True, exist_ok=True)

with ZipFile(cache / 'energy.zip') as archive:
    energy = pd.read_csv(archive.open('energydata_complete.csv'))
energy = energy.sort_values('date').reset_index(drop=True)
assert energy['date'].is_unique and not energy.isna().any().any()
hour = pd.to_datetime(energy.date).dt.hour + pd.to_datetime(energy.date).dt.minute / 60
energy['hour_sin'], energy['hour_cos'] = np.sin(2*np.pi*hour/24), np.cos(2*np.pi*hour/24)
energy['lag1'] = energy.Appliances.shift()
energy['lag6'] = energy.Appliances.shift(6)
names = ['T1','RH_1','T2','RH_2','T_out','RH_out','hour_sin','hour_cos','lag1','lag6']
energy.iloc[::50][['date','Appliances','T1','RH_1','T2','RH_2','T_out','RH_out']].to_csv(out / 'energy.csv', index=False)
frame = energy.dropna().reset_index(drop=True)
X = frame[names].to_numpy()
y = frame.Appliances.to_numpy()
a, b = int(.65*len(y)), int(.8*len(y))
def scores(actual, estimate):
    return dict(mae=mean_absolute_error(actual, estimate), rmse=root_mean_squared_error(actual, estimate), r2=r2_score(actual, estimate))
models = {'Linear regression': make_pipeline(StandardScaler(), LinearRegression()), 'Decision tree': DecisionTreeRegressor(max_depth=8, min_samples_leaf=10, random_state=461), 'Random forest': RandomForestRegressor(n_estimators=35, max_depth=12, min_samples_leaf=6, random_state=461, n_jobs=2)}
validation = {}
for name, model in models.items():
    model.fit(X[:a], y[:a])
    validation[name] = scores(y[a:b], model.predict(X[a:b]))
winner = min(validation, key=lambda name: validation[name]['rmse'])
def tree_payload(tree):
    return [[int(l), int(r), int(f), round(float(t), 6), round(float(v[0][0]), 6)] for l,r,f,t,v in zip(tree.children_left, tree.children_right, tree.feature, tree.threshold, tree.value)]
result = {}
for name, model in models.items():
    pred = model.predict(X[b:])
    result[name] = {'validation': validation[name], 'test': scores(y[b:], pred), 'sample': np.round(pred[::16], 2).tolist()}
    if name == 'Linear regression':
        scale, lr = model.steps[0][1], model.steps[1][1]
        result[name]['params'] = {'mean': scale.mean_.tolist(), 'scale': scale.scale_.tolist(), 'coef': lr.coef_.tolist(), 'bias': lr.intercept_}
    elif name == 'Decision tree':
        result[name]['params'] = {'trees':[tree_payload(model.tree_)]}
        result[name]['importance'] = model.feature_importances_.tolist()
    else:
        result[name]['params'] = {'trees':[tree_payload(t.tree_) for t in model.estimators_]}
        result[name]['importance'] = model.feature_importances_.tolist()
payload = {'names':names,'split':[a,b-a,len(y)-b],'winner':winner,'actual':y[b::16].tolist(),'baseline':scores(y[b:], X[b:,-2]), 'models':result,'medians':frame.iloc[:a][names].median().tolist(),'eda':energy.Appliances.describe().to_dict(),'original':len(energy),'interval':['2016-01-11','2016-05-27'],'boundaries':[frame.date.iloc[0],frame.date.iloc[a],frame.date.iloc[b],frame.date.iloc[-1]],'ranges':[[float(v),float(w)] for v,w in zip(X[:a].min(axis=0),X[:a].max(axis=0))]}
(out/'energy-model.json').write_text(json.dumps(payload,separators=(',',':'),allow_nan=False))

with ZipFile(cache / 'occupancy.zip') as archive:
    training, first, later = [pd.read_csv(archive.open(f + '.txt'),index_col=0) for f in ['datatraining','datatest','datatest2']]
cols = ['Temperature','Humidity','Light','CO2','HumidityRatio']
combined = pd.concat([training.iloc[::12],first.iloc[::12],later.iloc[::12]])
combined.to_csv(out / 'occupancy.csv',index=False)
occ = make_pipeline(StandardScaler(),LogisticRegression(random_state=461))
occ.fit(training[cols],training.Occupancy)
prediction = occ.predict(later[cols])
p,r,f,_=precision_recall_fscore_support(later.Occupancy,prediction,average='binary',zero_division=0)
scale, lr = occ.steps[0][1],occ.steps[1][1]
occ_json = dict(names=cols,mean=scale.mean_.tolist(),scale=scale.scale_.tolist(),coef=lr.coef_[0].tolist(),bias=lr.intercept_[0],metrics=dict(accuracy=accuracy_score(later.Occupancy,prediction),precision=p,recall=r,f1=f,cm=confusion_matrix(later.Occupancy,prediction).tolist()), counts=[len(training),len(first),len(later)])
(out/'presence-model.json').write_text(json.dumps(occ_json,allow_nan=False))
with ZipFile(cache/'power.zip') as archive:
    power = pd.read_csv(archive.open('household_power_consumption.txt'),sep=';',na_values=['?'],low_memory=False)
power.iloc[::3600].to_csv(out/'power.csv',index=False)
print('UCI source rows:',len(energy),len(training)+len(first)+len(later),len(power),'Power missing rows:',int(power.isna().any(axis=1).sum()))
print('EnergyBrain selected on validation:',winner)
for name, item in result.items():
    print(name, item['validation'], item['test'])
